import { GeneratedType, Registry } from "@cosmjs/proto-signing";
import { BinaryReader, BinaryWriter } from "cosmjs-types/binary";

export interface Exchange {
  id: string;
  adminAddress: string;
  reserveAddress: string;
  denomA: string;
  ibcDenomA: string;
  portA: string;
  channelA: string;
  denomB: string;
  ibcDenomB: string;
  portB: string;
  channelB: string;
  fee: string;
  limit: string;
  oracleRequestId: bigint;
  status: string;
  metadata: Record<string, string>;
}

export interface MsgRegisterExchange {
  adminAddress: string;
  exchange?: Exchange;
}

function createBaseExchange(): Exchange {
  return {
    id: "",
    adminAddress: "",
    reserveAddress: "",
    denomA: "",
    ibcDenomA: "",
    portA: "",
    channelA: "",
    denomB: "",
    ibcDenomB: "",
    portB: "",
    channelB: "",
    fee: "",
    limit: "",
    oracleRequestId: BigInt(0),
    status: "",
    metadata: {},
  };
}

function createBaseMsgRegisterExchange(): MsgRegisterExchange {
  return { adminAddress: "", exchange: undefined };
}

const ExchangeMetadataEntryCodec = {
  encode(message: { key: string; value: string }, writer: BinaryWriter = new BinaryWriter()): BinaryWriter {
    if (message.key !== "") writer.uint32(10).string(message.key);
    if (message.value !== "") writer.uint32(18).string(message.value);
    return writer;
  },

  decode(reader: BinaryReader, length: number): { key: string; value: string } {
    const end = reader.pos + length;
    const message = { key: "", value: "" };
    while (reader.pos < end) {
      const tag = reader.uint32();
      switch (tag >>> 3) {
        case 1:
          message.key = reader.string();
          break;
        case 2:
          message.value = reader.string();
          break;
        default:
          reader.skipType(tag & 7);
      }
    }
    return message;
  },
};

export const ExchangeCodec = {
  encode(message: Exchange, writer: BinaryWriter = new BinaryWriter()): BinaryWriter {
    if (message.id !== "") writer.uint32(10).string(message.id);
    if (message.adminAddress !== "") writer.uint32(18).string(message.adminAddress);
    if (message.reserveAddress !== "") writer.uint32(26).string(message.reserveAddress);
    if (message.denomA !== "") writer.uint32(34).string(message.denomA);
    if (message.ibcDenomA !== "") writer.uint32(42).string(message.ibcDenomA);
    if (message.portA !== "") writer.uint32(50).string(message.portA);
    if (message.channelA !== "") writer.uint32(58).string(message.channelA);
    if (message.denomB !== "") writer.uint32(66).string(message.denomB);
    if (message.ibcDenomB !== "") writer.uint32(74).string(message.ibcDenomB);
    if (message.portB !== "") writer.uint32(82).string(message.portB);
    if (message.channelB !== "") writer.uint32(90).string(message.channelB);
    if (message.fee !== "") writer.uint32(98).string(message.fee);
    if (message.limit !== "") writer.uint32(106).string(message.limit);
    if (message.oracleRequestId !== BigInt(0)) writer.uint32(112).uint64(message.oracleRequestId);
    if (message.status !== "") writer.uint32(122).string(message.status);

    Object.entries(message.metadata).forEach(([key, value]) => {
      writer.uint32(130).fork();
      ExchangeMetadataEntryCodec.encode({ key, value }, writer);
      writer.ldelim();
    });

    return writer;
  },

  decode(input: BinaryReader | Uint8Array, length?: number): Exchange {
    const reader = input instanceof BinaryReader ? input : new BinaryReader(input);
    const end = length === undefined ? reader.len : reader.pos + length;
    const message = createBaseExchange();

    while (reader.pos < end) {
      const tag = reader.uint32();
      switch (tag >>> 3) {
        case 1:
          message.id = reader.string();
          break;
        case 2:
          message.adminAddress = reader.string();
          break;
        case 3:
          message.reserveAddress = reader.string();
          break;
        case 4:
          message.denomA = reader.string();
          break;
        case 5:
          message.ibcDenomA = reader.string();
          break;
        case 6:
          message.portA = reader.string();
          break;
        case 7:
          message.channelA = reader.string();
          break;
        case 8:
          message.denomB = reader.string();
          break;
        case 9:
          message.ibcDenomB = reader.string();
          break;
        case 10:
          message.portB = reader.string();
          break;
        case 11:
          message.channelB = reader.string();
          break;
        case 12:
          message.fee = reader.string();
          break;
        case 13:
          message.limit = reader.string();
          break;
        case 14:
          message.oracleRequestId = reader.uint64();
          break;
        case 15:
          message.status = reader.string();
          break;
        case 16: {
          const entry = ExchangeMetadataEntryCodec.decode(reader, reader.uint32());
          if (entry.value !== undefined) message.metadata[entry.key] = entry.value;
          break;
        }
        default:
          reader.skipType(tag & 7);
      }
    }
    return message;
  },

  fromPartial(object: Partial<Exchange>): Exchange {
    return {
      id: object.id ?? "",
      adminAddress: object.adminAddress ?? "",
      reserveAddress: object.reserveAddress ?? "",
      denomA: object.denomA ?? "",
      ibcDenomA: object.ibcDenomA ?? "",
      portA: object.portA ?? "",
      channelA: object.channelA ?? "",
      denomB: object.denomB ?? "",
      ibcDenomB: object.ibcDenomB ?? "",
      portB: object.portB ?? "",
      channelB: object.channelB ?? "",
      fee: object.fee ?? "",
      limit: object.limit ?? "",
      oracleRequestId: object.oracleRequestId ?? BigInt(0),
      status: object.status ?? "",
      metadata: object.metadata ?? {},
    };
  },
};

export const MsgRegisterExchangeCodec = {
  typeUrl: "/guru.bex.v1.MsgRegisterExchange" as const,
  encode(message: MsgRegisterExchange, writer: BinaryWriter = new BinaryWriter()): BinaryWriter {
    if (message.adminAddress !== "") writer.uint32(10).string(message.adminAddress);
    if (message.exchange) {
      writer.uint32(26).fork();
      ExchangeCodec.encode(message.exchange, writer);
      writer.ldelim();
    }
    return writer;
  },
  decode(input: BinaryReader | Uint8Array): MsgRegisterExchange {
    const reader = input instanceof BinaryReader ? input : new BinaryReader(input);
    const message = createBaseMsgRegisterExchange();
    while (reader.pos < reader.len) {
      const tag = reader.uint32();
      switch (tag >>> 3) {
        case 1:
          message.adminAddress = reader.string();
          break;
        case 3:
          message.exchange = ExchangeCodec.decode(reader, reader.uint32());
          break;
        default:
          reader.skipType(tag & 7);
      }
    }
    return message;
  },

  fromPartial(object: Partial<MsgRegisterExchange>): MsgRegisterExchange {
    return {
      adminAddress: object.adminAddress ?? "",
      exchange: object.exchange ? ExchangeCodec.fromPartial(object.exchange) : undefined,
    };
  },
};

export function createBexRegistry(): Registry {
  const bexTypes: ReadonlyArray<[string, GeneratedType]> = [
    [MsgRegisterExchangeCodec.typeUrl, MsgRegisterExchangeCodec as unknown as GeneratedType],
  ];
  return new Registry(bexTypes);
}
