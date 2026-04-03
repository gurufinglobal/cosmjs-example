import { NextRequest, NextResponse } from "next/server";

import { queryFeemarketBaseFee, queryFeemarketBlockGas, queryFeemarketOverview, queryFeemarketParams } from "@/lib/feemarketQuery";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  const rpcEndpoint = process.env.COSMOS_RPC_ENDPOINT;
  const q = request.nextUrl.searchParams.get("type")?.trim() ?? "overview";

  if (!rpcEndpoint) {
    return NextResponse.json({ ok: false, error: "COSMOS_RPC_ENDPOINT is not configured." }, { status: 500 });
  }

  try {
    switch (q) {
      case "params":
        return NextResponse.json({ ok: true, result: await queryFeemarketParams(rpcEndpoint) });
      case "base_fee":
        return NextResponse.json({ ok: true, result: await queryFeemarketBaseFee(rpcEndpoint) });
      case "block_gas":
        return NextResponse.json({ ok: true, result: await queryFeemarketBlockGas(rpcEndpoint) });
      case "overview":
      default:
        return NextResponse.json({ ok: true, result: await queryFeemarketOverview(rpcEndpoint) });
    }
  } catch (unknownError) {
    const message = unknownError instanceof Error ? unknownError.message : "Unknown error";
    return NextResponse.json({ ok: false, error: message }, { status: 500 });
  }
}
