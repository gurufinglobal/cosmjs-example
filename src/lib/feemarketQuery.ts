import { BinaryReader } from "cosmjs-types/binary";

import { guruGrpcRequest } from "@/lib/guruGrpc";

const SERVICE = "guru.feemarket.v1.Query";

/**
 * Decode Params (guru/feemarket/v1/feemarket.proto) with JSON keys matching `gurud q feemarket params` (snake_case).
 */
function decodeParams(input: Uint8Array): Record<string, unknown> {
  const reader = new BinaryReader(input);
  const out: Record<string, unknown> = {};
  while (reader.pos < reader.len) {
    const tag = reader.uint32();
    switch (tag >>> 3) {
      case 1:
        out.no_base_fee = reader.bool();
        break;
      case 2:
        out.base_fee_change_denominator = reader.uint32();
        break;
      case 3:
        out.elasticity_multiplier = reader.uint32();
        break;
      case 5:
        out.enable_height = reader.int64().toString();
        break;
      case 6:
        out.base_fee = reader.string();
        break;
      case 7:
        out.min_gas_price = reader.string();
        break;
      case 8:
        out.min_gas_multiplier = reader.string();
        break;
      case 9:
        out.gas_price_adjustment_factor = reader.string();
        break;
      case 10:
        out.max_change_rate = reader.string();
        break;
      default:
        reader.skipType(tag & 7);
    }
  }
  return out;
}

function decodeQueryParamsResponseBytes(data: Uint8Array): { params: Record<string, unknown> } {
  const reader = new BinaryReader(data);
  let params: Record<string, unknown> = {};
  while (reader.pos < reader.len) {
    const tag = reader.uint32();
    if ((tag >>> 3) === 1) {
      params = decodeParams(reader.bytes());
    } else {
      reader.skipType(tag & 7);
    }
  }
  return { params };
}

export async function queryFeemarketParams(rpcEndpoint: string) {
  const raw = await guruGrpcRequest({
    rpcEndpoint,
    service: SERVICE,
    method: "Params",
    requestBytes: new Uint8Array(),
  });
  const decoded = decodeQueryParamsResponseBytes(raw);
  console.log(
    "[guru.feemarket.v1.Query/Params] grpc response",
    JSON.stringify(
      {
        rpcEndpoint,
        service: SERVICE,
        method: "Params",
        rawBytesLength: raw.length,
        decoded,
      },
      null,
      2,
    ),
  );
  return decoded;
}

export async function queryFeemarketBaseFee(rpcEndpoint: string) {
  const raw = await guruGrpcRequest({
    rpcEndpoint,
    service: SERVICE,
    method: "BaseFee",
    requestBytes: new Uint8Array(),
  });
  const reader = new BinaryReader(raw);
  let base_fee = "";
  while (reader.pos < reader.len) {
    const tag = reader.uint32();
    if ((tag >>> 3) === 1) {
      base_fee = reader.string();
    } else {
      reader.skipType(tag & 7);
    }
  }
  return { base_fee };
}

export async function queryFeemarketBlockGas(rpcEndpoint: string) {
  const raw = await guruGrpcRequest({
    rpcEndpoint,
    service: SERVICE,
    method: "BlockGas",
    requestBytes: new Uint8Array(),
  });
  const reader = new BinaryReader(raw);
  let gas = "0";
  while (reader.pos < reader.len) {
    const tag = reader.uint32();
    if ((tag >>> 3) === 1) {
      gas = reader.int64().toString();
    } else {
      reader.skipType(tag & 7);
    }
  }
  return { gas };
}

export async function queryFeemarketOverview(rpcEndpoint: string) {
  const [params, baseFee, blockGas] = await Promise.all([
    queryFeemarketParams(rpcEndpoint),
    queryFeemarketBaseFee(rpcEndpoint),
    queryFeemarketBlockGas(rpcEndpoint),
  ]);
  return {
    rpc_endpoint: rpcEndpoint,
    params: params.params,
    base_fee: baseFee.base_fee,
    block_gas: blockGas.gas,
  };
}
