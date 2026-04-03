import { NextRequest, NextResponse } from "next/server";

import {
  queryTranswapDenom,
  queryTranswapDenomHash,
  queryTranswapDenoms,
  queryTranswapEscrowAddress,
  queryTranswapOverview,
  queryTranswapTotalEscrow,
} from "@/lib/transwapQuery";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  const rpcEndpoint = process.env.COSMOS_RPC_ENDPOINT;
  const type = request.nextUrl.searchParams.get("type")?.trim() ?? "overview";
  const hash = request.nextUrl.searchParams.get("hash")?.trim() ?? "";
  const trace = request.nextUrl.searchParams.get("trace")?.trim() ?? "";
  const portId = request.nextUrl.searchParams.get("port_id")?.trim() ?? "";
  const channelId = request.nextUrl.searchParams.get("channel_id")?.trim() ?? "";
  const denom = request.nextUrl.searchParams.get("denom")?.trim() ?? "";

  if (!rpcEndpoint) {
    return NextResponse.json({ ok: false, error: "COSMOS_RPC_ENDPOINT is not configured." }, { status: 500 });
  }

  try {
    switch (type) {
      case "denoms":
        return NextResponse.json({ ok: true, result: await queryTranswapDenoms(rpcEndpoint) });
      case "denom": {
        if (!hash) {
          return NextResponse.json({ ok: false, error: "hash query parameter is required." }, { status: 400 });
        }
        return NextResponse.json({ ok: true, result: await queryTranswapDenom(rpcEndpoint, hash) });
      }
      case "denom_hash": {
        if (!trace) {
          return NextResponse.json({ ok: false, error: "trace query parameter is required." }, { status: 400 });
        }
        return NextResponse.json({ ok: true, result: await queryTranswapDenomHash(rpcEndpoint, trace) });
      }
      case "escrow": {
        if (!portId || !channelId) {
          return NextResponse.json(
            { ok: false, error: "port_id and channel_id query parameters are required." },
            { status: 400 },
          );
        }
        return NextResponse.json({
          ok: true,
          result: await queryTranswapEscrowAddress(rpcEndpoint, portId, channelId),
        });
      }
      case "total_escrow": {
        if (!denom) {
          return NextResponse.json({ ok: false, error: "denom query parameter is required." }, { status: 400 });
        }
        return NextResponse.json({ ok: true, result: await queryTranswapTotalEscrow(rpcEndpoint, denom) });
      }
      case "overview":
      default:
        return NextResponse.json({ ok: true, result: await queryTranswapOverview(rpcEndpoint) });
    }
  } catch (unknownError) {
    const message = unknownError instanceof Error ? unknownError.message : "Unknown error";
    return NextResponse.json({ ok: false, error: message }, { status: 500 });
  }
}
