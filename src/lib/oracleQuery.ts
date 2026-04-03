import { toBase64 } from "@cosmjs/encoding";
import { BinaryReader, BinaryWriter } from "cosmjs-types/binary";

import { guruGrpcRequest } from "@/lib/guruGrpc";

const SERVICE = "guru.oracle.v2.Query";

const categoryNames = ["CATEGORY_UNSPECIFIED", "CATEGORY_OPERATION", "CATEGORY_CRYPTO", "CATEGORY_CURRENCY"] as const;
const statusNames = ["STATUS_UNSPECIFIED", "STATUS_ACTIVE", "STATUS_INACTIVE"] as const;

function decodeParamsBytes(input: Uint8Array): Record<string, unknown> {
  const reader = new BinaryReader(input);
  const out: Record<string, unknown> = {};
  while (reader.pos < reader.len) {
    const tag = reader.uint32();
    switch (tag >>> 3) {
      case 1:
        out.enable = reader.bool();
        break;
      case 2:
        out.quorumRatio = reader.string();
        break;
      case 3:
        out.reportRetentionBlocks = reader.uint64().toString();
        break;
      default:
        reader.skipType(tag & 7);
    }
  }
  return out;
}

function decodeOracleRequestInner(reader: BinaryReader, len: number): Record<string, unknown> {
  const end = reader.pos + len;
  const out: Record<string, unknown> = {};
  while (reader.pos < end) {
    const tag = reader.uint32();
    switch (tag >>> 3) {
      case 1:
        out.id = reader.uint64().toString();
        break;
      case 2: {
        const v = reader.int32();
        out.category = categoryNames[v] ?? v;
        break;
      }
      case 3:
        out.symbol = reader.string();
        break;
      case 4:
        out.count = reader.int64().toString();
        break;
      case 5:
        out.period = reader.uint64().toString();
        break;
      case 6: {
        const v = reader.int32();
        out.status = statusNames[v] ?? v;
        break;
      }
      case 7:
        out.nonce = reader.uint64().toString();
        break;
      default:
        reader.skipType(tag & 7);
    }
  }
  return out;
}

function decodeOracleReportInner(reader: BinaryReader, len: number): Record<string, unknown> {
  const end = reader.pos + len;
  const out: Record<string, unknown> = {};
  while (reader.pos < end) {
    const tag = reader.uint32();
    switch (tag >>> 3) {
      case 1:
        out.requestId = reader.uint64().toString();
        break;
      case 2:
        out.provider = reader.string();
        break;
      case 3:
        out.rawData = reader.string();
        break;
      case 4:
        out.nonce = reader.uint64().toString();
        break;
      case 5:
        out.signature = toBase64(reader.bytes());
        break;
      default:
        reader.skipType(tag & 7);
    }
  }
  return out;
}

function decodeOracleResultInner(reader: BinaryReader, len: number): Record<string, unknown> {
  const end = reader.pos + len;
  const out: Record<string, unknown> = {};
  while (reader.pos < end) {
    const tag = reader.uint32();
    switch (tag >>> 3) {
      case 1:
        out.requestId = reader.uint64().toString();
        break;
      case 2:
        out.aggregatedData = reader.string();
        break;
      case 3:
        out.aggregatedHeight = reader.uint64().toString();
        break;
      case 4:
        out.aggregatedTime = reader.uint64().toString();
        break;
      case 5:
        out.nonce = reader.uint64().toString();
        break;
      default:
        reader.skipType(tag & 7);
    }
  }
  return out;
}

export async function queryOracleParams(rpcEndpoint: string) {
  const raw = await guruGrpcRequest({ rpcEndpoint, service: SERVICE, method: "Params", requestBytes: new Uint8Array() });
  const reader = new BinaryReader(raw);
  let params: Record<string, unknown> = {};
  while (reader.pos < reader.len) {
    const tag = reader.uint32();
    if ((tag >>> 3) === 1) {
      params = decodeParamsBytes(reader.bytes());
    } else {
      reader.skipType(tag & 7);
    }
  }
  return { params };
}

export async function queryOracleModerator(rpcEndpoint: string) {
  const raw = await guruGrpcRequest({
    rpcEndpoint,
    service: SERVICE,
    method: "ModeratorAddress",
    requestBytes: new Uint8Array(),
  });
  const reader = new BinaryReader(raw);
  let moderatorAddress = "";
  while (reader.pos < reader.len) {
    const tag = reader.uint32();
    if ((tag >>> 3) === 1) {
      moderatorAddress = reader.string();
    } else {
      reader.skipType(tag & 7);
    }
  }
  return { moderatorAddress };
}

export async function queryOracleRequest(rpcEndpoint: string, requestId: bigint) {
  const writer = new BinaryWriter();
  writer.uint32(8).uint64(requestId);
  const raw = await guruGrpcRequest({ rpcEndpoint, service: SERVICE, method: "OracleRequest", requestBytes: writer.finish() });
  const reader = new BinaryReader(raw);
  let request: Record<string, unknown> = {};
  while (reader.pos < reader.len) {
    const tag = reader.uint32();
    if ((tag >>> 3) === 1) {
      request = decodeOracleRequestInner(reader, reader.uint32());
    } else {
      reader.skipType(tag & 7);
    }
  }
  return { request };
}

export async function queryOracleRequests(
  rpcEndpoint: string,
  filters?: { category?: number; status?: number },
) {
  const writer = new BinaryWriter();
  if (filters?.category !== undefined) {
    writer.uint32(8).int32(filters.category);
  }
  if (filters?.status !== undefined) {
    writer.uint32(16).int32(filters.status);
  }
  const raw = await guruGrpcRequest({
    rpcEndpoint,
    service: SERVICE,
    method: "OracleRequests",
    requestBytes: writer.finish(),
  });
  const reader = new BinaryReader(raw);
  const requests: unknown[] = [];
  while (reader.pos < reader.len) {
    const tag = reader.uint32();
    if ((tag >>> 3) === 1) {
      requests.push(decodeOracleRequestInner(reader, reader.uint32()));
    } else {
      reader.skipType(tag & 7);
    }
  }
  return { requests };
}

export async function queryOracleReports(
  rpcEndpoint: string,
  input: { requestId: bigint; nonce?: bigint; provider?: string },
) {
  const writer = new BinaryWriter();
  writer.uint32(8).uint64(input.requestId);
  if (input.nonce !== undefined) {
    writer.uint32(16).uint64(input.nonce);
  }
  if (input.provider) {
    writer.uint32(26).string(input.provider);
  }
  const raw = await guruGrpcRequest({
    rpcEndpoint,
    service: SERVICE,
    method: "OracleReports",
    requestBytes: writer.finish(),
  });
  const reader = new BinaryReader(raw);
  const reports: unknown[] = [];
  while (reader.pos < reader.len) {
    const tag = reader.uint32();
    if ((tag >>> 3) === 1) {
      reports.push(decodeOracleReportInner(reader, reader.uint32()));
    } else {
      reader.skipType(tag & 7);
    }
  }
  return { reports };
}

export async function queryOracleResult(rpcEndpoint: string, requestId: bigint, nonce: bigint) {
  const writer = new BinaryWriter();
  writer.uint32(8).uint64(requestId);
  writer.uint32(16).uint64(nonce);
  const raw = await guruGrpcRequest({
    rpcEndpoint,
    service: SERVICE,
    method: "OracleResult",
    requestBytes: writer.finish(),
  });
  const reader = new BinaryReader(raw);
  let result: Record<string, unknown> = {};
  while (reader.pos < reader.len) {
    const tag = reader.uint32();
    if ((tag >>> 3) === 1) {
      result = decodeOracleResultInner(reader, reader.uint32());
    } else {
      reader.skipType(tag & 7);
    }
  }
  return { result };
}

export async function queryOracleResults(rpcEndpoint: string, requestId: bigint) {
  const writer = new BinaryWriter();
  writer.uint32(8).uint64(requestId);
  const raw = await guruGrpcRequest({
    rpcEndpoint,
    service: SERVICE,
    method: "OracleResults",
    requestBytes: writer.finish(),
  });
  const reader = new BinaryReader(raw);
  const results: unknown[] = [];
  while (reader.pos < reader.len) {
    const tag = reader.uint32();
    if ((tag >>> 3) === 1) {
      results.push(decodeOracleResultInner(reader, reader.uint32()));
    } else {
      reader.skipType(tag & 7);
    }
  }
  return { results };
}

export async function queryOracleCategories(rpcEndpoint: string) {
  const raw = await guruGrpcRequest({
    rpcEndpoint,
    service: SERVICE,
    method: "Categories",
    requestBytes: new Uint8Array(),
  });
  const reader = new BinaryReader(raw);
  const categories: string[] = [];
  while (reader.pos < reader.len) {
    const tag = reader.uint32();
    if ((tag >>> 3) === 1) {
      const v = reader.int32();
      categories.push(categoryNames[v] ?? String(v));
    } else {
      reader.skipType(tag & 7);
    }
  }
  return { categories };
}

export async function queryOracleWhitelist(rpcEndpoint: string) {
  const raw = await guruGrpcRequest({
    rpcEndpoint,
    service: SERVICE,
    method: "Whitelist",
    requestBytes: new Uint8Array(),
  });
  const reader = new BinaryReader(raw);
  const addresses: string[] = [];
  let count = "0";
  while (reader.pos < reader.len) {
    const tag = reader.uint32();
    if ((tag >>> 3) === 1) {
      addresses.push(reader.string());
    } else if ((tag >>> 3) === 2) {
      count = reader.uint64().toString();
    } else {
      reader.skipType(tag & 7);
    }
  }
  return { addresses, count };
}

export async function queryOracleOverview(rpcEndpoint: string) {
  const [params, moderator, categories, whitelist] = await Promise.all([
    queryOracleParams(rpcEndpoint),
    queryOracleModerator(rpcEndpoint),
    queryOracleCategories(rpcEndpoint),
    queryOracleWhitelist(rpcEndpoint),
  ]);
  return {
    rpcEndpoint,
    params: params.params,
    moderatorAddress: moderator.moderatorAddress,
    categories: categories.categories,
    whitelist: whitelist.addresses,
    whitelistCount: whitelist.count,
  };
}
