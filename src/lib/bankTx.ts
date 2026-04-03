import { DirectEthSecp256k1HdWallet, type EncodeObject } from "@cosmjs/proto-signing";
import { StdFee } from "@cosmjs/amino";
import { BroadcastTxError, GasPrice, SigningStargateClient, calculateFee } from "@cosmjs/stargate";
import { TxRaw } from "cosmjs-types/cosmos/tx/v1beta1/tx";

import { buildSignedTxRawEthDirect } from "@/lib/ethDirectSign";
import { accountFromAnyWithGuru } from "@/lib/guruAccountParser";
import { FeeTraceCollector, type FeeTraceEntry } from "@/lib/feeTrace";
import { applyGasMultiplier, estimateGasUsed } from "@/lib/gasEstimate";

export type BankSendInput = {
  rpcEndpoint: string;
  mnemonic: string;
  addressPrefix: string;
  ethPubkeyTypeUrl: string;
  gasPrice: string;
  /** Used when simulation fails or is disabled (see gasEstimateMultiplier). */
  gasLimit: string;
  /** e.g. "1.4" — applied to simulated gas_used (ceil). */
  gasEstimateMultiplier: string;
  toAddress: string;
  amount: string;
  denom: string;
  memo?: string;
};

export type BankSendResult = {
  signerAddress: string;
  toAddress: string;
  amount: string;
  denom: string;
  transactionHash: string;
  code: number;
  height: number;
  gasWanted: string;
  gasUsed: string;
  rawLog: string;
  /** Ordered steps: simulate → gas → fee → broadcast (for debugging). */
  feeTrace: FeeTraceEntry[];
};

function parseMinimumGlobalFee(error: unknown): { amount: string; denom: string } | null {
  const text = error instanceof Error ? error.message : String(error);
  const match = text.match(/minimum global fee\s*\([^<]+<\s*([0-9]+)([a-zA-Z0-9/]+)\)/i);
  if (!match) return null;
  return { amount: match[1], denom: match[2] };
}

function buildBumpedFee(minimum: { amount: string; denom: string }, gasLimit: string): StdFee {
  const minAmount = BigInt(minimum.amount);
  // Add 10% buffer to avoid repeated insufficient fee errors from rounding.
  const buffered = (minAmount * BigInt(110)) / BigInt(100) + BigInt(1);
  return {
    amount: [{ amount: buffered.toString(), denom: minimum.denom }],
    gas: gasLimit,
  };
}

export async function sendBankTx(input: BankSendInput): Promise<BankSendResult> {
  const trace = new FeeTraceCollector();

  let gasPrice: GasPrice;
  try {
    gasPrice = GasPrice.fromString(input.gasPrice);
  } catch {
    throw new Error(`Invalid gas price string: '${input.gasPrice}'. Use e.g. '0.025uguru'.`);
  }
  trace.log("fee.gasPrice", {
    raw: input.gasPrice,
    parsed: gasPrice.toString(),
    amount: gasPrice.amount.toString(),
    denom: gasPrice.denom,
  });

  const multiplier = Number(input.gasEstimateMultiplier);
  if (!Number.isFinite(multiplier) || multiplier <= 0) {
    throw new Error("gasEstimateMultiplier must be a positive number (e.g. 1.4).");
  }
  trace.log("fee.multiplierConfig", { gasEstimateMultiplier: input.gasEstimateMultiplier, multiplier });

  const wallet = await DirectEthSecp256k1HdWallet.fromMnemonic(input.mnemonic, {
    prefix: input.addressPrefix,
  });
  const [account] = await wallet.getAccounts();

  const signingClient = await SigningStargateClient.connectWithSigner(input.rpcEndpoint, wallet, {
    gasPrice,
    accountParser: accountFromAnyWithGuru,
  });

  try {
    trace.log("client.connected", { rpcEndpoint: input.rpcEndpoint });

    const memo = input.memo ?? "bank send";
    const messages: EncodeObject[] = [
      {
        typeUrl: "/cosmos.bank.v1beta1.MsgSend",
        value: {
          fromAddress: account.address,
          toAddress: input.toAddress,
          amount: [{ amount: input.amount, denom: input.denom }],
        },
      },
    ];

    let gasLimitNumber: number;
    try {
      const estimatedGas = await estimateGasUsed(
        signingClient,
        wallet,
        account.address,
        messages,
        memo,
        input.ethPubkeyTypeUrl,
        trace,
      );
      gasLimitNumber = applyGasMultiplier(estimatedGas, multiplier, trace);
    } catch (simError) {
      const fallback = Number(input.gasLimit);
      trace.log("simulate.fallback", {
        error: simError instanceof Error ? simError.message : String(simError),
        txGasLimitEnv: input.gasLimit,
        fallbackParsed: fallback,
      });
      if (!Number.isInteger(fallback) || fallback <= 0) {
        throw new Error(
          "Gas simulation failed and TX_GAS_LIMIT fallback is invalid. Set TX_GAS_LIMIT to a positive integer.",
        );
      }
      gasLimitNumber = fallback;
      trace.log("gas.useFallbackLimit", { gasWanted: gasLimitNumber });
    }

    const signAndBroadcastWithFee = async (fee: StdFee, label: string) => {
      trace.log(`broadcast.sign.${label}`, {
        feeGas: fee.gas,
        feeAmount: fee.amount,
      });
      const txRaw = await buildSignedTxRawEthDirect({
        signingClient,
        wallet,
        signerAddress: account.address,
        messages: [...messages],
        fee,
        memo,
        ethPubkeyTypeUrl: input.ethPubkeyTypeUrl,
      });

      const txBytes = TxRaw.encode(txRaw).finish();
      trace.log(`broadcast.txBytes.${label}`, { byteLength: txBytes.length });
      return signingClient.broadcastTx(txBytes);
    };

    const baseFee = calculateFee(gasLimitNumber, gasPrice);
    trace.log("fee.calculateFee", {
      gasWanted: gasLimitNumber,
      gasPrice: gasPrice.toString(),
      stdFee: baseFee,
      note: "calculateFee = ceil(gasPrice.amount * gasWanted) in fee denom",
    });
    const gasLimitStr = String(gasLimitNumber);

    let deliverTx;
    try {
      deliverTx = await signAndBroadcastWithFee(baseFee, "initial");
    } catch (error) {
      const minimumFee = parseMinimumGlobalFee(error);
      trace.log("broadcast.failed", {
        error: error instanceof Error ? error.message : String(error),
        isBroadcastTxError: error instanceof BroadcastTxError,
        parsedMinimumGlobalFee: minimumFee,
      });
      if (error instanceof BroadcastTxError && minimumFee) {
        const bumpedFee = buildBumpedFee(minimumFee, gasLimitStr);
        trace.log("fee.minimumGlobalFeeBump", {
          minimumFromChain: minimumFee,
          bumpedStdFee: bumpedFee,
        });
        deliverTx = await signAndBroadcastWithFee(bumpedFee, "bumped");
      } else {
        throw error;
      }
    }

    trace.log("broadcast.deliverTx", {
      transactionHash: deliverTx.transactionHash,
      code: deliverTx.code,
      height: deliverTx.height,
      gasWanted: deliverTx.gasWanted.toString(),
      gasUsed: deliverTx.gasUsed.toString(),
    });

    return {
      signerAddress: account.address,
      toAddress: input.toAddress,
      amount: input.amount,
      denom: input.denom,
      transactionHash: deliverTx.transactionHash,
      code: deliverTx.code,
      height: deliverTx.height,
      gasWanted: deliverTx.gasWanted.toString(),
      gasUsed: deliverTx.gasUsed.toString(),
      rawLog: deliverTx.rawLog ?? "",
      feeTrace: trace.entries,
    };
  } finally {
    signingClient.disconnect();
  }
}
