import { NextResponse } from "next/server";

import { getSignerOverview } from "@/lib/signerInfo";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  const rpcEndpoint = process.env.COSMOS_RPC_ENDPOINT;
  const mnemonic = process.env.TX_SIGNER_MNEMONIC;
  const addressPrefix = process.env.ADDRESS_PREFIX ?? "guru";

  if (!rpcEndpoint || !mnemonic) {
    return NextResponse.json(
      {
        ok: false,
        error: "COSMOS_RPC_ENDPOINT and TX_SIGNER_MNEMONIC must be configured to show signer info.",
      },
      { status: 503 },
    );
  }

  try {
    const result = await getSignerOverview({ rpcEndpoint, mnemonic, addressPrefix });
    return NextResponse.json({ ok: true, result });
  } catch (unknownError) {
    const message = unknownError instanceof Error ? unknownError.message : "Unknown error";
    return NextResponse.json({ ok: false, error: message }, { status: 500 });
  }
}
