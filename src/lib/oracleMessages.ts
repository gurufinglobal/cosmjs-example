import type { GeneratedType } from "@cosmjs/proto-signing";
import { Registry } from "@cosmjs/proto-signing";
import { defaultRegistryTypes } from "@cosmjs/stargate";
import { BinaryReader, BinaryWriter } from "cosmjs-types/binary";

/** Matches guru.oracle.v2.Category */
export type OracleCategory = 0 | 1 | 2 | 3;
/** Matches guru.oracle.v2.Status */
export type OracleStatus = 0 | 1 | 2;

export type MsgUpdateModeratorAddress = {
  moderatorAddress: string;
  newModeratorAddress: string;
};

export type MsgRegisterOracleRequest = {
  moderatorAddress: string;
  category: OracleCategory;
  symbol: string;
  count: bigint;
  period: bigint;
};

export type MsgUpdateOracleRequest = {
  moderatorAddress: string;
  requestId: bigint;
  count: bigint;
  period: bigint;
  status: OracleStatus;
};

export type MsgSubmitOracleReport = {
  providerAddress: string;
  requestId: bigint;
  rawData: string;
  nonce: bigint;
  signature: Uint8Array;
};

export type MsgAddToWhitelist = {
  moderatorAddress: string;
  address: string;
};

export type MsgRemoveFromWhitelist = {
  moderatorAddress: string;
  address: string;
};

function encodeStringField(w: BinaryWriter, fieldNumber: number, value: string) {
  if (value === "") return;
  w.uint32((fieldNumber << 3) | 2).string(value);
}

export const MsgUpdateModeratorAddressCodec = {
  typeUrl: "/guru.oracle.v2.MsgUpdateModeratorAddress" as const,
  encode(m: MsgUpdateModeratorAddress, w: BinaryWriter = new BinaryWriter()): BinaryWriter {
    encodeStringField(w, 1, m.moderatorAddress);
    encodeStringField(w, 2, m.newModeratorAddress);
    return w;
  },
  decode(input: Uint8Array): MsgUpdateModeratorAddress {
    const reader = new BinaryReader(input);
    const out: MsgUpdateModeratorAddress = { moderatorAddress: "", newModeratorAddress: "" };
    while (reader.pos < reader.len) {
      const tag = reader.uint32();
      switch (tag >>> 3) {
        case 1:
          out.moderatorAddress = reader.string();
          break;
        case 2:
          out.newModeratorAddress = reader.string();
          break;
        default:
          reader.skipType(tag & 7);
      }
    }
    return out;
  },
  fromPartial(o: Partial<MsgUpdateModeratorAddress>): MsgUpdateModeratorAddress {
    return {
      moderatorAddress: o.moderatorAddress ?? "",
      newModeratorAddress: o.newModeratorAddress ?? "",
    };
  },
};

export const MsgRegisterOracleRequestCodec = {
  typeUrl: "/guru.oracle.v2.MsgRegisterOracleRequest" as const,
  encode(m: MsgRegisterOracleRequest, w: BinaryWriter = new BinaryWriter()): BinaryWriter {
    encodeStringField(w, 1, m.moderatorAddress);
    w.uint32(16).int32(m.category);
    encodeStringField(w, 3, m.symbol);
    w.uint32(32).uint64(m.count);
    w.uint32(40).uint64(m.period);
    return w;
  },
  decode(input: Uint8Array): MsgRegisterOracleRequest {
    const reader = new BinaryReader(input);
    const out: MsgRegisterOracleRequest = {
      moderatorAddress: "",
      category: 0,
      symbol: "",
      count: BigInt(0),
      period: BigInt(0),
    };
    while (reader.pos < reader.len) {
      const tag = reader.uint32();
      switch (tag >>> 3) {
        case 1:
          out.moderatorAddress = reader.string();
          break;
        case 2:
          out.category = reader.int32() as OracleCategory;
          break;
        case 3:
          out.symbol = reader.string();
          break;
        case 4:
          out.count = BigInt(reader.uint64().toString());
          break;
        case 5:
          out.period = BigInt(reader.uint64().toString());
          break;
        default:
          reader.skipType(tag & 7);
      }
    }
    return out;
  },
  fromPartial(o: Partial<MsgRegisterOracleRequest>): MsgRegisterOracleRequest {
    return {
      moderatorAddress: o.moderatorAddress ?? "",
      category: (o.category ?? 0) as OracleCategory,
      symbol: o.symbol ?? "",
      count: BigInt(o.count?.toString() ?? "0"),
      period: BigInt(o.period?.toString() ?? "0"),
    };
  },
};

export const MsgUpdateOracleRequestCodec = {
  typeUrl: "/guru.oracle.v2.MsgUpdateOracleRequest" as const,
  encode(m: MsgUpdateOracleRequest, w: BinaryWriter = new BinaryWriter()): BinaryWriter {
    encodeStringField(w, 1, m.moderatorAddress);
    w.uint32(16).uint64(m.requestId);
    w.uint32(24).uint64(m.count);
    w.uint32(32).uint64(m.period);
    w.uint32(40).int32(m.status);
    return w;
  },
  decode(input: Uint8Array): MsgUpdateOracleRequest {
    const reader = new BinaryReader(input);
    const out: MsgUpdateOracleRequest = {
      moderatorAddress: "",
      requestId: BigInt(0),
      count: BigInt(0),
      period: BigInt(0),
      status: 0,
    };
    while (reader.pos < reader.len) {
      const tag = reader.uint32();
      switch (tag >>> 3) {
        case 1:
          out.moderatorAddress = reader.string();
          break;
        case 2:
          out.requestId = BigInt(reader.uint64().toString());
          break;
        case 3:
          out.count = BigInt(reader.uint64().toString());
          break;
        case 4:
          out.period = BigInt(reader.uint64().toString());
          break;
        case 5:
          out.status = reader.int32() as OracleStatus;
          break;
        default:
          reader.skipType(tag & 7);
      }
    }
    return out;
  },
  fromPartial(o: Partial<MsgUpdateOracleRequest>): MsgUpdateOracleRequest {
    return {
      moderatorAddress: o.moderatorAddress ?? "",
      requestId: BigInt(o.requestId?.toString() ?? "0"),
      count: BigInt(o.count?.toString() ?? "0"),
      period: BigInt(o.period?.toString() ?? "0"),
      status: (o.status ?? 0) as OracleStatus,
    };
  },
};

export const MsgSubmitOracleReportCodec = {
  typeUrl: "/guru.oracle.v2.MsgSubmitOracleReport" as const,
  encode(m: MsgSubmitOracleReport, w: BinaryWriter = new BinaryWriter()): BinaryWriter {
    encodeStringField(w, 1, m.providerAddress);
    w.uint32(16).uint64(m.requestId);
    encodeStringField(w, 3, m.rawData);
    w.uint32(32).uint64(m.nonce);
    if (m.signature.length > 0) {
      w.uint32(42).bytes(m.signature);
    }
    return w;
  },
  decode(input: Uint8Array): MsgSubmitOracleReport {
    const reader = new BinaryReader(input);
    const out: MsgSubmitOracleReport = {
      providerAddress: "",
      requestId: BigInt(0),
      rawData: "",
      nonce: BigInt(0),
      signature: new Uint8Array(),
    };
    while (reader.pos < reader.len) {
      const tag = reader.uint32();
      switch (tag >>> 3) {
        case 1:
          out.providerAddress = reader.string();
          break;
        case 2:
          out.requestId = BigInt(reader.uint64().toString());
          break;
        case 3:
          out.rawData = reader.string();
          break;
        case 4:
          out.nonce = BigInt(reader.uint64().toString());
          break;
        case 5:
          out.signature = reader.bytes();
          break;
        default:
          reader.skipType(tag & 7);
      }
    }
    return out;
  },
  fromPartial(o: Partial<MsgSubmitOracleReport>): MsgSubmitOracleReport {
    const sig = o.signature;
    return {
      providerAddress: o.providerAddress ?? "",
      requestId: BigInt(o.requestId?.toString() ?? "0"),
      rawData: o.rawData ?? "",
      nonce: BigInt(o.nonce?.toString() ?? "0"),
      signature: sig instanceof Uint8Array ? sig : new Uint8Array(),
    };
  },
};

export const MsgAddToWhitelistCodec = {
  typeUrl: "/guru.oracle.v2.MsgAddToWhitelist" as const,
  encode(m: MsgAddToWhitelist, w: BinaryWriter = new BinaryWriter()): BinaryWriter {
    encodeStringField(w, 1, m.moderatorAddress);
    encodeStringField(w, 2, m.address);
    return w;
  },
  decode(input: Uint8Array): MsgAddToWhitelist {
    const reader = new BinaryReader(input);
    const out: MsgAddToWhitelist = { moderatorAddress: "", address: "" };
    while (reader.pos < reader.len) {
      const tag = reader.uint32();
      switch (tag >>> 3) {
        case 1:
          out.moderatorAddress = reader.string();
          break;
        case 2:
          out.address = reader.string();
          break;
        default:
          reader.skipType(tag & 7);
      }
    }
    return out;
  },
  fromPartial(o: Partial<MsgAddToWhitelist>): MsgAddToWhitelist {
    return {
      moderatorAddress: o.moderatorAddress ?? "",
      address: o.address ?? "",
    };
  },
};

export const MsgRemoveFromWhitelistCodec = {
  typeUrl: "/guru.oracle.v2.MsgRemoveFromWhitelist" as const,
  encode(m: MsgRemoveFromWhitelist, w: BinaryWriter = new BinaryWriter()): BinaryWriter {
    encodeStringField(w, 1, m.moderatorAddress);
    encodeStringField(w, 2, m.address);
    return w;
  },
  decode(input: Uint8Array): MsgRemoveFromWhitelist {
    const reader = new BinaryReader(input);
    const out: MsgRemoveFromWhitelist = { moderatorAddress: "", address: "" };
    while (reader.pos < reader.len) {
      const tag = reader.uint32();
      switch (tag >>> 3) {
        case 1:
          out.moderatorAddress = reader.string();
          break;
        case 2:
          out.address = reader.string();
          break;
        default:
          reader.skipType(tag & 7);
      }
    }
    return out;
  },
  fromPartial(o: Partial<MsgRemoveFromWhitelist>): MsgRemoveFromWhitelist {
    return {
      moderatorAddress: o.moderatorAddress ?? "",
      address: o.address ?? "",
    };
  },
};

const oracleTypes: ReadonlyArray<[string, GeneratedType]> = [
  [MsgUpdateModeratorAddressCodec.typeUrl, MsgUpdateModeratorAddressCodec as unknown as GeneratedType],
  [MsgRegisterOracleRequestCodec.typeUrl, MsgRegisterOracleRequestCodec as unknown as GeneratedType],
  [MsgUpdateOracleRequestCodec.typeUrl, MsgUpdateOracleRequestCodec as unknown as GeneratedType],
  [MsgSubmitOracleReportCodec.typeUrl, MsgSubmitOracleReportCodec as unknown as GeneratedType],
  [MsgAddToWhitelistCodec.typeUrl, MsgAddToWhitelistCodec as unknown as GeneratedType],
  [MsgRemoveFromWhitelistCodec.typeUrl, MsgRemoveFromWhitelistCodec as unknown as GeneratedType],
];

export function createOracleRegistry(): Registry {
  return new Registry([...defaultRegistryTypes, ...oracleTypes]);
}
