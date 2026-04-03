import { NextRequest, NextResponse } from "next/server";

import { queryBexOverview } from "@/lib/bexQuery";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  const rpcEndpoint = process.env.COSMOS_RPC_ENDPOINT;
  const addressFromQuery = request.nextUrl.searchParams.get("address")?.trim() ?? "";
  const fallbackAddress = process.env.BEX_ADMIN_ADDRESS?.trim() ?? "";
  const checkedAddress = addressFromQuery || fallbackAddress;

  if (!rpcEndpoint) {
    return NextResponse.json(
      { ok: false, error: "COSMOS_RPC_ENDPOINT is not configured." },
      { status: 500 },
    );
  }

  if (!checkedAddress) {
    return NextResponse.json(
      {
        ok: false,
        error: "address query param is required (or set BEX_ADMIN_ADDRESS in env).",
      },
      { status: 400 },
    );
  }

  try {
    const result = await queryBexOverview({
      rpcEndpoint,
      checkedAddress,
    });

    return NextResponse.json({ ok: true, result });
  } catch (unknownError) {
    const message = unknownError instanceof Error ? unknownError.message : "Unknown error";
    return NextResponse.json({ ok: false, error: message }, { status: 500 });
  }
}
