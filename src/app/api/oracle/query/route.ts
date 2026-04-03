import { NextRequest, NextResponse } from "next/server";

import {
  queryOracleCategories,
  queryOracleModerator,
  queryOracleOverview,
  queryOracleParams,
  queryOracleReports,
  queryOracleRequest,
  queryOracleRequests,
  queryOracleResult,
  queryOracleResults,
  queryOracleWhitelist,
} from "@/lib/oracleQuery";

export const dynamic = "force-dynamic";

function parseU64(s: string | null, name: string): bigint {
  const t = s?.trim() ?? "";
  if (!t) {
    throw new Error(`${name} is required.`);
  }
  return BigInt(t);
}

export async function GET(request: NextRequest) {
  const rpcEndpoint = process.env.COSMOS_RPC_ENDPOINT;
  const p = request.nextUrl.searchParams;
  const type = p.get("type")?.trim() ?? "overview";

  if (!rpcEndpoint) {
    return NextResponse.json({ ok: false, error: "COSMOS_RPC_ENDPOINT is not configured." }, { status: 500 });
  }

  try {
    switch (type) {
      case "params":
        return NextResponse.json({ ok: true, result: await queryOracleParams(rpcEndpoint) });
      case "moderator":
        return NextResponse.json({ ok: true, result: await queryOracleModerator(rpcEndpoint) });
      case "categories":
        return NextResponse.json({ ok: true, result: await queryOracleCategories(rpcEndpoint) });
      case "whitelist":
        return NextResponse.json({ ok: true, result: await queryOracleWhitelist(rpcEndpoint) });
      case "request": {
        const id = parseU64(p.get("request_id"), "request_id");
        return NextResponse.json({ ok: true, result: await queryOracleRequest(rpcEndpoint, id) });
      }
      case "requests": {
        const filters: { category?: number; status?: number } = {};
        const cat = p.get("category");
        const st = p.get("status");
        if (cat !== null && cat !== "") filters.category = Number(cat);
        if (st !== null && st !== "") filters.status = Number(st);
        return NextResponse.json({ ok: true, result: await queryOracleRequests(rpcEndpoint, filters) });
      }
      case "reports": {
        const requestId = parseU64(p.get("request_id"), "request_id");
        const nonce = p.get("nonce")?.trim();
        const provider = p.get("provider")?.trim() ?? "";
        return NextResponse.json({
          ok: true,
          result: await queryOracleReports(rpcEndpoint, {
            requestId,
            nonce: nonce ? BigInt(nonce) : undefined,
            provider: provider || undefined,
          }),
        });
      }
      case "result": {
        const requestId = parseU64(p.get("request_id"), "request_id");
        const nonce = parseU64(p.get("nonce") ?? "0", "nonce");
        return NextResponse.json({ ok: true, result: await queryOracleResult(rpcEndpoint, requestId, nonce) });
      }
      case "results": {
        const requestId = parseU64(p.get("request_id"), "request_id");
        return NextResponse.json({ ok: true, result: await queryOracleResults(rpcEndpoint, requestId) });
      }
      case "overview":
      default:
        return NextResponse.json({ ok: true, result: await queryOracleOverview(rpcEndpoint) });
    }
  } catch (unknownError) {
    const message = unknownError instanceof Error ? unknownError.message : "Unknown error";
    return NextResponse.json({ ok: false, error: message }, { status: 500 });
  }
}
