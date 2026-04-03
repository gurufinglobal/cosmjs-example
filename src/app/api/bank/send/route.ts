import { NextRequest, NextResponse } from "next/server";

import { sendBankTx } from "@/lib/bankTx";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type BankSendBody = {
  toAddress: string;
  amount: string;
  denom: string;
  memo?: string;
};

function normalizeGasPriceFromEnv(rawGasPrice: string, fallbackDenom: string): string {
  const trimmed = rawGasPrice.trim().replace(/^['"]|['"]$/g, "");
  const compact = trimmed.replace(/\s+/g, "");

  if (!compact) {
    throw new Error("GAS_PRICE is empty.");
  }

  // Number-only input like "0.01" -> append denom from TX_FEE_DENOM.
  if (/^\d+(\.\d+)?$/.test(compact)) {
    return `${compact}${fallbackDenom}`;
  }

  return compact;
}

function isPositiveIntegerString(value: string): boolean {
  return /^[1-9]\d*$/.test(value);
}

export async function POST(request: NextRequest) {
  const rpcEndpoint = process.env.COSMOS_RPC_ENDPOINT;
  const mnemonic = process.env.TX_SIGNER_MNEMONIC;
  const addressPrefix = process.env.ADDRESS_PREFIX ?? "guru";
  const ethPubkeyTypeUrl =
    process.env.ETH_PUBKEY_TYPE_URL ?? "/guru.crypto.v1.ethsecp256k1.PubKey";
  const rawGasPrice = process.env.GAS_PRICE ?? process.env["gas_price"] ?? "0.025";
  const gasPriceDenom = process.env.TX_FEE_DENOM ?? "uguru";
  const gasPrice = normalizeGasPriceFromEnv(rawGasPrice, gasPriceDenom);
  const gasLimit = process.env.TX_GAS_LIMIT ?? "300000";
  const gasEstimateMultiplier = process.env.GAS_ESTIMATE_MULTIPLIER ?? "1.4";

  if (!rpcEndpoint || !mnemonic) {
    return NextResponse.json(
      {
        ok: false,
        error: "COSMOS_RPC_ENDPOINT and TX_SIGNER_MNEMONIC must be configured.",
      },
      { status: 500 },
    );
  }

  let body: BankSendBody;
  try {
    body = (await request.json()) as BankSendBody;
  } catch {
    return NextResponse.json({ ok: false, error: "Invalid JSON body." }, { status: 400 });
  }

  const toAddress = body.toAddress?.trim() ?? "";
  const amount = body.amount?.trim() ?? "";
  const denom = body.denom?.trim() ?? "";
  const memo = body.memo?.trim() ?? "";

  if (!toAddress || !amount || !denom) {
    return NextResponse.json(
      { ok: false, error: "toAddress, amount, denom are required." },
      { status: 400 },
    );
  }

  if (!isPositiveIntegerString(amount)) {
    return NextResponse.json(
      { ok: false, error: "amount must be a positive integer string." },
      { status: 400 },
    );
  }

  try {
    const result = await sendBankTx({
      rpcEndpoint,
      mnemonic,
      addressPrefix,
      ethPubkeyTypeUrl,
      gasPrice,
      gasLimit,
      gasEstimateMultiplier,
      toAddress,
      amount,
      denom,
      memo,
    });

    return NextResponse.json({ ok: true, result });
  } catch (unknownError) {
    const message = unknownError instanceof Error ? unknownError.message : "Unknown error";
    return NextResponse.json({ ok: false, error: message }, { status: 500 });
  }
}
