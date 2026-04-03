import { NextRequest, NextResponse } from "next/server";

import {
  queryFeepolicyDiscount,
  queryFeepolicyDiscounts,
  queryFeepolicyModerator,
  queryFeepolicyOverview,
} from "@/lib/feepolicyQuery";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  const rpcEndpoint = process.env.COSMOS_RPC_ENDPOINT;
  const type = request.nextUrl.searchParams.get("type")?.trim() ?? "overview";
  const address = request.nextUrl.searchParams.get("address")?.trim() ?? "";

  if (!rpcEndpoint) {
    return NextResponse.json({ ok: false, error: "COSMOS_RPC_ENDPOINT is not configured." }, { status: 500 });
  }

  try {
    switch (type) {
      case "moderator":
        return NextResponse.json({ ok: true, result: await queryFeepolicyModerator(rpcEndpoint) });
      case "discounts":
        return NextResponse.json({ ok: true, result: await queryFeepolicyDiscounts(rpcEndpoint) });
      case "discount": {
        if (!address) {
          return NextResponse.json({ ok: false, error: "address query parameter is required." }, { status: 400 });
        }
        return NextResponse.json({ ok: true, result: await queryFeepolicyDiscount(rpcEndpoint, address) });
      }
      case "overview":
      default:
        return NextResponse.json({ ok: true, result: await queryFeepolicyOverview(rpcEndpoint) });
    }
  } catch (unknownError) {
    const message = unknownError instanceof Error ? unknownError.message : "Unknown error";
    return NextResponse.json({ ok: false, error: message }, { status: 500 });
  }
}
