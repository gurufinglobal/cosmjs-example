import { NextRequest, NextResponse } from "next/server";

import type { EncodeObject } from "@cosmjs/proto-signing";

import {
  MsgChangeModeratorCodec,
  MsgRegisterDiscountsCodec,
  MsgRemoveDiscountsCodec,
  type AccountDiscount,
} from "@/lib/feepolicyMessages";
import { createFeepolicyRegistry } from "@/lib/feepolicyMessages";
import { normalizeGasPriceFromEnv } from "@/lib/gasEnv";
import { submitGuruTx } from "@/lib/guruTxSubmit";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type TxBody =
  | { msgType: "change_moderator"; moderatorAddress: string; newModeratorAddress: string }
  | {
      msgType: "remove_discounts";
      moderatorAddress: string;
      address: string;
      module: string;
      msgTypeField: string;
    }
  | { msgType: "register_discounts"; moderatorAddress: string; discounts: AccountDiscount[] };

function toEncodeObject(body: TxBody): EncodeObject {
  switch (body.msgType) {
    case "change_moderator":
      return {
        typeUrl: MsgChangeModeratorCodec.typeUrl,
        value: {
          moderatorAddress: body.moderatorAddress,
          newModeratorAddress: body.newModeratorAddress,
        },
      };
    case "remove_discounts":
      return {
        typeUrl: MsgRemoveDiscountsCodec.typeUrl,
        value: {
          moderatorAddress: body.moderatorAddress,
          address: body.address,
          module: body.module,
          msgType: body.msgTypeField,
        },
      };
    case "register_discounts":
      return {
        typeUrl: MsgRegisterDiscountsCodec.typeUrl,
        value: {
          moderatorAddress: body.moderatorAddress,
          discounts: body.discounts,
        },
      };
    default: {
      const _exhaustive: never = body;
      throw new Error(`Unknown msgType: ${JSON.stringify(_exhaustive)}`);
    }
  }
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
      { ok: false, error: "COSMOS_RPC_ENDPOINT and TX_SIGNER_MNEMONIC must be configured." },
      { status: 500 },
    );
  }

  let body: TxBody;
  try {
    body = (await request.json()) as TxBody;
  } catch {
    return NextResponse.json({ ok: false, error: "Invalid JSON body." }, { status: 400 });
  }

  if (!body || typeof body !== "object" || !("msgType" in body)) {
    return NextResponse.json({ ok: false, error: "msgType is required." }, { status: 400 });
  }

  if (body.msgType === "register_discounts" && !Array.isArray(body.discounts)) {
    return NextResponse.json({ ok: false, error: "discounts must be a JSON array." }, { status: 400 });
  }

  try {
    const messages: EncodeObject[] = [toEncodeObject(body)];
    const result = await submitGuruTx({
      rpcEndpoint,
      mnemonic,
      addressPrefix,
      ethPubkeyTypeUrl,
      gasPrice,
      gasLimit,
      gasEstimateMultiplier,
      memo: "feepolicy tx (cosmjs-example)",
      registry: createFeepolicyRegistry(),
      messages,
    });
    return NextResponse.json({ ok: true, result });
  } catch (unknownError) {
    const message = unknownError instanceof Error ? unknownError.message : "Unknown error";
    return NextResponse.json({ ok: false, error: message }, { status: 500 });
  }
}
