import { DirectEthSecp256k1HdWallet, EncodeObject } from "@cosmjs/proto-signing";
import { Uint53 } from "@cosmjs/math";
import { createProtobufRpcClient, QueryClient, SigningStargateClient } from "@cosmjs/stargate";
import { SignMode } from "cosmjs-types/cosmos/tx/signing/v1beta1/signing";
import { ServiceClientImpl, SimulateRequest } from "cosmjs-types/cosmos/tx/v1beta1/service";
import { AuthInfo, Fee, Tx, TxBody } from "cosmjs-types/cosmos/tx/v1beta1/tx";
import type { Any } from "cosmjs-types/google/protobuf/any";

import { encodeGuruEthPubkeyAny } from "@/lib/ethDirectSign";
import type { FeeTraceCollector } from "@/lib/feeTrace";

function forceQueryClientBase(signingClient: SigningStargateClient): QueryClient {
  return (signingClient as unknown as { forceGetQueryClient(): QueryClient }).forceGetQueryClient();
}

/**
 * Guru chain does not register /cosmos.evm.crypto.v1.ethsecp256k1.PubKey.
 * CosmJS tx.simulate() uses encodePubkey() which picks that type for eth accounts — simulation fails.
 * Build the same Tx as CosmJS but with guru.crypto.v1.ethsecp256k1.PubKey in signer_infos.
 */
async function simulateWithGuruPubkey(
  signingClient: SigningStargateClient,
  anyMsgs: readonly Any[],
  memo: string,
  sequence: number,
  pubkeyAny: Any,
): Promise<{ gasInfo?: { gasUsed?: bigint } }> {
  const rpc = createProtobufRpcClient(forceQueryClientBase(signingClient));
  const service = new ServiceClientImpl(rpc);

  const tx = Tx.fromPartial({
    body: TxBody.fromPartial({
      messages: [...anyMsgs],
      memo,
    }),
    authInfo: AuthInfo.fromPartial({
      fee: Fee.fromPartial({}),
      signerInfos: [
        {
          publicKey: pubkeyAny,
          sequence: BigInt(sequence),
          modeInfo: { single: { mode: SignMode.SIGN_MODE_UNSPECIFIED } },
        },
      ],
    }),
    signatures: [new Uint8Array()],
  });

  const response = await service.Simulate(
    SimulateRequest.fromPartial({
      txBytes: Tx.encode(tx).finish(),
    }),
  );
  return response;
}

/**
 * Runs /cosmos.tx.v1beta1.Service/Simulate and returns gas_used.
 */
export async function estimateGasUsed(
  signingClient: SigningStargateClient,
  wallet: DirectEthSecp256k1HdWallet,
  signerAddress: string,
  messages: readonly EncodeObject[],
  memo: string,
  ethPubkeyTypeUrl: string,
  trace?: FeeTraceCollector,
): Promise<number> {
  trace?.log("simulate.start", {
    signerAddress,
    messageCount: messages.length,
    messageTypeUrls: messages.map((m) => m.typeUrl),
    memo,
    ethPubkeyTypeUrl,
  });

  const anyMsgs = messages.map((m) => signingClient.registry.encodeAsAny(m));
  const accountFromSigner = (await wallet.getAccounts()).find((a) => a.address === signerAddress);
  if (!accountFromSigner) {
    throw new Error(`Signer address ${signerAddress} not found in wallet`);
  }
  const pubkeyAny = encodeGuruEthPubkeyAny(accountFromSigner.pubkey, ethPubkeyTypeUrl);
  const { accountNumber, sequence } = await signingClient.getSequence(signerAddress);
  const chainId = await signingClient.getChainId();

  trace?.log("simulate.context", {
    chainId,
    accountNumber,
    sequence,
    pubkeyAlgo: accountFromSigner.algo,
    pubkeyTypeUrlUsed: pubkeyAny.typeUrl,
  });

  const { gasInfo } = await simulateWithGuruPubkey(signingClient, anyMsgs, memo, sequence, pubkeyAny);
  if (!gasInfo?.gasUsed) {
    throw new Error("Simulation returned no gas info");
  }

  const gasUsedRaw = gasInfo.gasUsed.toString();
  const gasUsedNumber = Uint53.fromString(gasUsedRaw).toNumber();

  trace?.log("simulate.result", {
    gasUsedRaw,
    gasUsedNumber,
  });

  return gasUsedNumber;
}

/**
 * estimated_gas * multiplier, rounded up (CosmJS default gas multiplier is often ~1.3–1.4).
 */
export function applyGasMultiplier(
  estimatedGas: number,
  multiplier: number,
  trace?: FeeTraceCollector,
): number {
  if (!Number.isFinite(multiplier) || multiplier <= 0) {
    throw new Error("gas estimate multiplier must be a positive number");
  }
  const gasWanted = Math.max(1, Math.ceil(estimatedGas * multiplier));
  trace?.log("gas.applyMultiplier", {
    estimatedGas,
    multiplier,
    formula: "ceil(estimatedGas * multiplier)",
    gasWanted,
  });
  return gasWanted;
}
