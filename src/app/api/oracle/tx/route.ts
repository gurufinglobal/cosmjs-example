import { NextRequest, NextResponse } from "next/server";

import type { EncodeObject } from "@cosmjs/proto-signing";

import {
  MsgAddToWhitelistCodec,
  MsgRegisterOracleRequestCodec,
  MsgRemoveFromWhitelistCodec,
  MsgSubmitOracleReportCodec,
  MsgUpdateModeratorAddressCodec,
  MsgUpdateOracleRequestCodec,
  createOracleRegistry,
  type OracleCategory,
  type OracleStatus,
} from "@/lib/oracleMessages";
import { normalizeGasPriceFromEnv } from "@/lib/gasEnv";
import { submitGuruTx } from "@/lib/guruTxSubmit";
import { fromBase64 } from "@cosmjs/encoding";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type TxBody =
  | { msgType: "update_moderator"; moderatorAddress: string; newModeratorAddress: string }
  | {
      msgType: "register_oracle_request";
      moderatorAddress: string;
      category: number;
      symbol: string;
      count: string;
      period: string;
    }
  | {
      msgType: "update_oracle_request";
      moderatorAddress: string;
      requestId: string;
      count: string;
      period: string;
      status: number;
    }
  | {
      msgType: "submit_oracle_report";
      providerAddress: string;
      requestId: string;
      rawData: string;
      nonce: string;
      signatureBase64: string;
    }
  | { msgType: "add_whitelist"; moderatorAddress: string; address: string }
  | { msgType: "remove_whitelist"; moderatorAddress: string; address: string };

function toEncodeObject(body: TxBody): EncodeObject {
  switch (body.msgType) {
    case "update_moderator":
      return {
        typeUrl: MsgUpdateModeratorAddressCodec.typeUrl,
        value: {
          moderatorAddress: body.moderatorAddress,
          newModeratorAddress: body.newModeratorAddress,
        },
      };
    case "register_oracle_request":
      return {
        typeUrl: MsgRegisterOracleRequestCodec.typeUrl,
        value: {
          moderatorAddress: body.moderatorAddress,
          category: body.category as OracleCategory,
          symbol: body.symbol,
          count: BigInt(body.count),
          period: BigInt(body.period),
        },
      };
    case "update_oracle_request":
      return {
        typeUrl: MsgUpdateOracleRequestCodec.typeUrl,
        value: {
          moderatorAddress: body.moderatorAddress,
          requestId: BigInt(body.requestId),
          count: BigInt(body.count),
          period: BigInt(body.period),
          status: body.status as OracleStatus,
        },
      };
    case "submit_oracle_report":
      return {
        typeUrl: MsgSubmitOracleReportCodec.typeUrl,
        value: {
          providerAddress: body.providerAddress,
          requestId: BigInt(body.requestId),
          rawData: body.rawData,
          nonce: BigInt(body.nonce),
          signature: fromBase64(body.signatureBase64),
        },
      };
    case "add_whitelist":
      return {
        typeUrl: MsgAddToWhitelistCodec.typeUrl,
        value: {
          moderatorAddress: body.moderatorAddress,
          address: body.address,
        },
      };
    case "remove_whitelist":
      return {
        typeUrl: MsgRemoveFromWhitelistCodec.typeUrl,
        value: {
          moderatorAddress: body.moderatorAddress,
          address: body.address,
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
      memo: "oracle tx (cosmjs-example)",
      registry: createOracleRegistry(),
      messages,
    });
    return NextResponse.json({ ok: true, result });
  } catch (unknownError) {
    const message = unknownError instanceof Error ? unknownError.message : "Unknown error";
    return NextResponse.json({ ok: false, error: message }, { status: 500 });
  }
}
