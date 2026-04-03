import { NextRequest, NextResponse } from "next/server";

import { registerBexExchangeTx } from "@/lib/bexTx";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type RegisterBody = {
  adminAddress: string;
  reserveAddress: string;
  denomA: string;
  ibcDenomA?: string;
  portA?: string;
  channelA?: string;
  denomB: string;
  ibcDenomB?: string;
  portB?: string;
  channelB?: string;
  fee: string;
  limit: string;
  oracleRequestId?: string;
  status?: string;
  exchangeId?: string;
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

  let body: RegisterBody;
  try {
    body = (await request.json()) as RegisterBody;
  } catch {
    return NextResponse.json({ ok: false, error: "Invalid JSON body." }, { status: 400 });
  }

  if (!body.adminAddress || !body.reserveAddress || !body.denomA || !body.denomB) {
    return NextResponse.json(
      {
        ok: false,
        error: "adminAddress, reserveAddress, denomA, denomB are required.",
      },
      { status: 400 },
    );
  }

  try {
    const result = await registerBexExchangeTx({
      rpcEndpoint,
      mnemonic,
      addressPrefix,
      ethPubkeyTypeUrl,
      gasPrice,
      gasLimit,
      gasEstimateMultiplier,
      exchange: {
        id: body.exchangeId?.trim() ?? "",
        adminAddress: body.adminAddress.trim(),
        reserveAddress: body.reserveAddress.trim(),
        denomA: body.denomA.trim(),
        ibcDenomA: body.ibcDenomA?.trim() ?? "",
        portA: body.portA?.trim() ?? "",
        channelA: body.channelA?.trim() ?? "",
        denomB: body.denomB.trim(),
        ibcDenomB: body.ibcDenomB?.trim() ?? "",
        portB: body.portB?.trim() ?? "",
        channelB: body.channelB?.trim() ?? "",
        fee: body.fee?.trim() ?? "",
        limit: body.limit?.trim() ?? "",
        oracleRequestId: body.oracleRequestId?.trim() || "0",
        status: body.status?.trim() ?? "",
        metadata: {},
      },
    });

    return NextResponse.json({ ok: true, result });
  } catch (unknownError) {
    const message = unknownError instanceof Error ? unknownError.message : "Unknown error";
    return NextResponse.json({ ok: false, error: message }, { status: 500 });
  }
}
