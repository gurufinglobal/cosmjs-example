import { NextRequest, NextResponse } from "next/server";

import { queryBankBalances } from "@/lib/bankQuery";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  const rpcEndpoint = process.env.COSMOS_RPC_ENDPOINT;
  const address = request.nextUrl.searchParams.get("address")?.trim() ?? "";

  if (!rpcEndpoint) {
    return NextResponse.json(
      { ok: false, error: "COSMOS_RPC_ENDPOINT is not configured." },
      { status: 500 },
    );
  }

  if (!address) {
    return NextResponse.json({ ok: false, error: "address query parameter is required." }, { status: 400 });
  }

  try {
    const result = await queryBankBalances({ rpcEndpoint, address });
    return NextResponse.json({ ok: true, result });
  } catch (unknownError) {
    const message = unknownError instanceof Error ? unknownError.message : "Unknown error";
    return NextResponse.json({ ok: false, error: message }, { status: 500 });
  }
}
