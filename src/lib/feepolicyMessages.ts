import type { GeneratedType } from "@cosmjs/proto-signing";
import { Registry } from "@cosmjs/proto-signing";
import { defaultRegistryTypes } from "@cosmjs/stargate";
import { BinaryReader, BinaryWriter } from "cosmjs-types/binary";

export type Discount = {
  discountType: string;
  msgType: string;
  amount: string;
};

export type ModuleDiscount = {
  module: string;
  discounts: Discount[];
};

export type AccountDiscount = {
  address: string;
  modules: ModuleDiscount[];
};

export type MsgRegisterDiscounts = {
  moderatorAddress: string;
  discounts: AccountDiscount[];
};

export type MsgRemoveDiscounts = {
  moderatorAddress: string;
  address: string;
  module: string;
  msgType: string;
};

export type MsgChangeModerator = {
  moderatorAddress: string;
  newModeratorAddress: string;
};

function encodeDiscount(d: Discount, w: BinaryWriter): void {
  if (d.discountType) w.uint32(10).string(d.discountType);
  if (d.msgType) w.uint32(18).string(d.msgType);
  if (d.amount) w.uint32(26).string(d.amount);
}

function encodeModuleDiscount(m: ModuleDiscount, w: BinaryWriter): void {
  if (m.module) w.uint32(10).string(m.module);
  for (const d of m.discounts) {
    w.uint32(18).fork();
    encodeDiscount(d, w);
    w.ldelim();
  }
}

function encodeAccountDiscount(a: AccountDiscount, w: BinaryWriter): void {
  if (a.address) w.uint32(10).string(a.address);
  for (const mod of a.modules) {
    w.uint32(18).fork();
    encodeModuleDiscount(mod, w);
    w.ldelim();
  }
}

export const MsgRegisterDiscountsCodec = {
  typeUrl: "/guru.feepolicy.v1.MsgRegisterDiscounts" as const,
  encode(m: MsgRegisterDiscounts, writer: BinaryWriter = new BinaryWriter()): BinaryWriter {
    if (m.moderatorAddress) writer.uint32(10).string(m.moderatorAddress);
    for (const acc of m.discounts) {
      writer.uint32(18).fork();
      encodeAccountDiscount(acc, writer);
      writer.ldelim();
    }
    return writer;
  },
  decode(input: Uint8Array): MsgRegisterDiscounts {
    const reader = new BinaryReader(input);
    const out: MsgRegisterDiscounts = { moderatorAddress: "", discounts: [] };
    while (reader.pos < reader.len) {
      const tag = reader.uint32();
      if ((tag >>> 3) === 1) {
        out.moderatorAddress = reader.string();
      } else if ((tag >>> 3) === 2) {
        out.discounts.push(decodeAccountDiscount(reader, reader.uint32()));
      } else {
        reader.skipType(tag & 7);
      }
    }
    return out;
  },
  fromPartial(o: Partial<MsgRegisterDiscounts>): MsgRegisterDiscounts {
    return {
      moderatorAddress: o.moderatorAddress ?? "",
      discounts: o.discounts?.map((a) => ({
        address: a.address ?? "",
        modules:
          a.modules?.map((m) => ({
            module: m.module ?? "",
            discounts:
              m.discounts?.map((d) => ({
                discountType: d.discountType ?? "",
                msgType: d.msgType ?? "",
                amount: d.amount ?? "",
              })) ?? [],
          })) ?? [],
      })) ?? [],
    };
  },
};

function decodeDiscount(reader: BinaryReader, len: number): Discount {
  const end = reader.pos + len;
  const d: Discount = { discountType: "", msgType: "", amount: "" };
  while (reader.pos < end) {
    const tag = reader.uint32();
    switch (tag >>> 3) {
      case 1:
        d.discountType = reader.string();
        break;
      case 2:
        d.msgType = reader.string();
        break;
      case 3:
        d.amount = reader.string();
        break;
      default:
        reader.skipType(tag & 7);
    }
  }
  return d;
}

function decodeModuleDiscount(reader: BinaryReader, len: number): ModuleDiscount {
  const end = reader.pos + len;
  const m: ModuleDiscount = { module: "", discounts: [] };
  while (reader.pos < end) {
    const tag = reader.uint32();
    if ((tag >>> 3) === 1) {
      m.module = reader.string();
    } else if ((tag >>> 3) === 2) {
      m.discounts.push(decodeDiscount(reader, reader.uint32()));
    } else {
      reader.skipType(tag & 7);
    }
  }
  return m;
}

function decodeAccountDiscount(reader: BinaryReader, len: number): AccountDiscount {
  const end = reader.pos + len;
  const a: AccountDiscount = { address: "", modules: [] };
  while (reader.pos < end) {
    const tag = reader.uint32();
    if ((tag >>> 3) === 1) {
      a.address = reader.string();
    } else if ((tag >>> 3) === 2) {
      a.modules.push(decodeModuleDiscount(reader, reader.uint32()));
    } else {
      reader.skipType(tag & 7);
    }
  }
  return a;
}

export const MsgRemoveDiscountsCodec = {
  typeUrl: "/guru.feepolicy.v1.MsgRemoveDiscounts" as const,
  encode(m: MsgRemoveDiscounts, w: BinaryWriter = new BinaryWriter()): BinaryWriter {
    if (m.moderatorAddress) w.uint32(10).string(m.moderatorAddress);
    if (m.address) w.uint32(18).string(m.address);
    if (m.module) w.uint32(26).string(m.module);
    if (m.msgType) w.uint32(34).string(m.msgType);
    return w;
  },
  decode(input: Uint8Array): MsgRemoveDiscounts {
    const reader = new BinaryReader(input);
    const m: MsgRemoveDiscounts = { moderatorAddress: "", address: "", module: "", msgType: "" };
    while (reader.pos < reader.len) {
      const tag = reader.uint32();
      switch (tag >>> 3) {
        case 1:
          m.moderatorAddress = reader.string();
          break;
        case 2:
          m.address = reader.string();
          break;
        case 3:
          m.module = reader.string();
          break;
        case 4:
          m.msgType = reader.string();
          break;
        default:
          reader.skipType(tag & 7);
      }
    }
    return m;
  },
  fromPartial(o: Partial<MsgRemoveDiscounts>): MsgRemoveDiscounts {
    return {
      moderatorAddress: o.moderatorAddress ?? "",
      address: o.address ?? "",
      module: o.module ?? "",
      msgType: o.msgType ?? "",
    };
  },
};

export const MsgChangeModeratorCodec = {
  typeUrl: "/guru.feepolicy.v1.MsgChangeModerator" as const,
  encode(m: MsgChangeModerator, w: BinaryWriter = new BinaryWriter()): BinaryWriter {
    if (m.moderatorAddress) w.uint32(10).string(m.moderatorAddress);
    if (m.newModeratorAddress) w.uint32(18).string(m.newModeratorAddress);
    return w;
  },
  decode(input: Uint8Array): MsgChangeModerator {
    const reader = new BinaryReader(input);
    const m: MsgChangeModerator = { moderatorAddress: "", newModeratorAddress: "" };
    while (reader.pos < reader.len) {
      const tag = reader.uint32();
      switch (tag >>> 3) {
        case 1:
          m.moderatorAddress = reader.string();
          break;
        case 2:
          m.newModeratorAddress = reader.string();
          break;
        default:
          reader.skipType(tag & 7);
      }
    }
    return m;
  },
  fromPartial(o: Partial<MsgChangeModerator>): MsgChangeModerator {
    return {
      moderatorAddress: o.moderatorAddress ?? "",
      newModeratorAddress: o.newModeratorAddress ?? "",
    };
  },
};

export function createFeepolicyRegistry(): Registry {
  const feepolicyTypes: ReadonlyArray<[string, GeneratedType]> = [
    [MsgRegisterDiscountsCodec.typeUrl, MsgRegisterDiscountsCodec as unknown as GeneratedType],
    [MsgRemoveDiscountsCodec.typeUrl, MsgRemoveDiscountsCodec as unknown as GeneratedType],
    [MsgChangeModeratorCodec.typeUrl, MsgChangeModeratorCodec as unknown as GeneratedType],
  ];
  return new Registry([...defaultRegistryTypes, ...feepolicyTypes]);
}
