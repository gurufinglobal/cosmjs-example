import { BinaryReader, BinaryWriter } from "cosmjs-types/binary";

import { guruGrpcRequest } from "@/lib/guruGrpc";

const SERVICE = "guru.transwap.v1.Query";

function decodeHop(reader: BinaryReader, len: number): Record<string, unknown> {
  const end = reader.pos + len;
  const out: Record<string, unknown> = {};
  while (reader.pos < end) {
    const tag = reader.uint32();
    if ((tag >>> 3) === 1) {
      out.portId = reader.string();
    } else if ((tag >>> 3) === 2) {
      out.channelId = reader.string();
    } else {
      reader.skipType(tag & 7);
    }
  }
  return out;
}

function decodeDenom(reader: BinaryReader, len: number): Record<string, unknown> {
  const end = reader.pos + len;
  const out: Record<string, unknown> = { trace: [] as unknown[] };
  while (reader.pos < end) {
    const tag = reader.uint32();
    if ((tag >>> 3) === 1) {
      out.base = reader.string();
    } else if ((tag >>> 3) === 3) {
      (out.trace as unknown[]).push(decodeHop(reader, reader.uint32()));
    } else {
      reader.skipType(tag & 7);
    }
  }
  return out;
}

function decodeCoin(reader: BinaryReader, len: number): Record<string, unknown> {
  const end = reader.pos + len;
  const out: Record<string, unknown> = {};
  while (reader.pos < end) {
    const tag = reader.uint32();
    if ((tag >>> 3) === 1) {
      out.denom = reader.string();
    } else if ((tag >>> 3) === 2) {
      out.amount = reader.string();
    } else {
      reader.skipType(tag & 7);
    }
  }
  return out;
}

export async function queryTranswapDenom(rpcEndpoint: string, hash: string) {
  const writer = new BinaryWriter();
  writer.uint32(10).string(hash);
  const raw = await guruGrpcRequest({ rpcEndpoint, service: SERVICE, method: "Denom", requestBytes: writer.finish() });
  const reader = new BinaryReader(raw);
  let denom: Record<string, unknown> = {};
  while (reader.pos < reader.len) {
    const tag = reader.uint32();
    if ((tag >>> 3) === 1) {
      denom = decodeDenom(reader, reader.uint32());
    } else {
      reader.skipType(tag & 7);
    }
  }
  return { denom };
}

export async function queryTranswapDenoms(rpcEndpoint: string) {
  const raw = await guruGrpcRequest({
    rpcEndpoint,
    service: SERVICE,
    method: "Denoms",
    requestBytes: new Uint8Array(),
  });
  const reader = new BinaryReader(raw);
  const denoms: unknown[] = [];
  while (reader.pos < reader.len) {
    const tag = reader.uint32();
    if ((tag >>> 3) === 1) {
      denoms.push(decodeDenom(reader, reader.uint32()));
    } else {
      reader.skipType(tag & 7);
    }
  }
  return { denoms };
}

export async function queryTranswapDenomHash(rpcEndpoint: string, trace: string) {
  const writer = new BinaryWriter();
  writer.uint32(10).string(trace);
  const raw = await guruGrpcRequest({
    rpcEndpoint,
    service: SERVICE,
    method: "DenomHash",
    requestBytes: writer.finish(),
  });
  const reader = new BinaryReader(raw);
  let hash = "";
  while (reader.pos < reader.len) {
    const tag = reader.uint32();
    if ((tag >>> 3) === 1) {
      hash = reader.string();
    } else {
      reader.skipType(tag & 7);
    }
  }
  return { hash };
}

export async function queryTranswapEscrowAddress(rpcEndpoint: string, portId: string, channelId: string) {
  const writer = new BinaryWriter();
  writer.uint32(10).string(portId);
  writer.uint32(18).string(channelId);
  const raw = await guruGrpcRequest({
    rpcEndpoint,
    service: SERVICE,
    method: "EscrowAddress",
    requestBytes: writer.finish(),
  });
  const reader = new BinaryReader(raw);
  let escrowAddress = "";
  while (reader.pos < reader.len) {
    const tag = reader.uint32();
    if ((tag >>> 3) === 1) {
      escrowAddress = reader.string();
    } else {
      reader.skipType(tag & 7);
    }
  }
  return { escrowAddress };
}

export async function queryTranswapTotalEscrow(rpcEndpoint: string, denom: string) {
  const writer = new BinaryWriter();
  writer.uint32(10).string(denom);
  const raw = await guruGrpcRequest({
    rpcEndpoint,
    service: SERVICE,
    method: "TotalEscrowForDenom",
    requestBytes: writer.finish(),
  });
  const reader = new BinaryReader(raw);
  let amount: Record<string, unknown> = {};
  while (reader.pos < reader.len) {
    const tag = reader.uint32();
    if ((tag >>> 3) === 1) {
      amount = decodeCoin(reader, reader.uint32());
    } else {
      reader.skipType(tag & 7);
    }
  }
  return { amount };
}

export async function queryTranswapOverview(rpcEndpoint: string) {
  const denoms = await queryTranswapDenoms(rpcEndpoint);
  return {
    rpcEndpoint,
    denomCount: denoms.denoms.length,
    denoms: denoms.denoms,
  };
}
