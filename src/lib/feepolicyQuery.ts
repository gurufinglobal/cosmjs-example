import { BinaryReader, BinaryWriter } from "cosmjs-types/binary";

import { guruGrpcRequest } from "@/lib/guruGrpc";

const SERVICE = "guru.feepolicy.v1.Query";

function decodeDiscount(reader: BinaryReader, len: number): Record<string, unknown> {
  const end = reader.pos + len;
  const out: Record<string, unknown> = {};
  while (reader.pos < end) {
    const tag = reader.uint32();
    switch (tag >>> 3) {
      case 1:
        out.discountType = reader.string();
        break;
      case 2:
        out.msgType = reader.string();
        break;
      case 3:
        out.amount = reader.string();
        break;
      default:
        reader.skipType(tag & 7);
    }
  }
  return out;
}

function decodeModuleDiscount(reader: BinaryReader, len: number): Record<string, unknown> {
  const end = reader.pos + len;
  const out: Record<string, unknown> = { discounts: [] as unknown[] };
  while (reader.pos < end) {
    const tag = reader.uint32();
    if ((tag >>> 3) === 1) {
      out.module = reader.string();
    } else if ((tag >>> 3) === 2) {
      (out.discounts as unknown[]).push(decodeDiscount(reader, reader.uint32()));
    } else {
      reader.skipType(tag & 7);
    }
  }
  return out;
}

function decodeAccountDiscount(reader: BinaryReader, len: number): Record<string, unknown> {
  const end = reader.pos + len;
  const out: Record<string, unknown> = { modules: [] as unknown[] };
  while (reader.pos < end) {
    const tag = reader.uint32();
    if ((tag >>> 3) === 1) {
      out.address = reader.string();
    } else if ((tag >>> 3) === 2) {
      (out.modules as unknown[]).push(decodeModuleDiscount(reader, reader.uint32()));
    } else {
      reader.skipType(tag & 7);
    }
  }
  return out;
}

function decodeDiscountsResponse(data: Uint8Array): { discounts: unknown[]; paginationNextKey?: string } {
  const reader = new BinaryReader(data);
  const discounts: unknown[] = [];
  let paginationNextKey: string | undefined;
  while (reader.pos < reader.len) {
    const tag = reader.uint32();
    if ((tag >>> 3) === 1) {
      discounts.push(decodeAccountDiscount(reader, reader.uint32()));
    } else if ((tag >>> 3) === 2) {
      const pend = reader.pos + reader.uint32();
      while (reader.pos < pend) {
        const ptag = reader.uint32();
        if ((ptag >>> 3) === 1) {
          paginationNextKey = reader.string();
        } else {
          reader.skipType(ptag & 7);
        }
      }
    } else {
      reader.skipType(tag & 7);
    }
  }
  return { discounts, paginationNextKey };
}

function decodeDiscountSingle(data: Uint8Array): { discount: Record<string, unknown> } {
  const reader = new BinaryReader(data);
  let discount: Record<string, unknown> = {};
  while (reader.pos < reader.len) {
    const tag = reader.uint32();
    if ((tag >>> 3) === 1) {
      discount = decodeAccountDiscount(reader, reader.uint32());
    } else {
      reader.skipType(tag & 7);
    }
  }
  return { discount };
}

export async function queryFeepolicyModerator(rpcEndpoint: string) {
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

export async function queryFeepolicyDiscounts(rpcEndpoint: string) {
  const raw = await guruGrpcRequest({
    rpcEndpoint,
    service: SERVICE,
    method: "Discounts",
    requestBytes: new Uint8Array(),
  });
  return decodeDiscountsResponse(raw);
}

export async function queryFeepolicyDiscount(rpcEndpoint: string, address: string) {
  const writer = new BinaryWriter();
  writer.uint32(10).string(address);
  const raw = await guruGrpcRequest({
    rpcEndpoint,
    service: SERVICE,
    method: "Discount",
    requestBytes: writer.finish(),
  });
  return decodeDiscountSingle(raw);
}

export async function queryFeepolicyOverview(rpcEndpoint: string) {
  const [moderator, discounts] = await Promise.all([
    queryFeepolicyModerator(rpcEndpoint),
    queryFeepolicyDiscounts(rpcEndpoint),
  ]);
  return {
    rpcEndpoint,
    moderatorAddress: moderator.moderatorAddress,
    discounts: discounts.discounts,
    paginationNextKey: discounts.paginationNextKey ?? null,
  };
}
