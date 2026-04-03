import { QueryClient, createProtobufRpcClient } from "@cosmjs/stargate";
import { Tendermint37Client } from "@cosmjs/tendermint-rpc";
import { BinaryReader, BinaryWriter } from "cosmjs-types/binary";

type BexOverviewInput = {
  rpcEndpoint: string;
  checkedAddress: string;
};

export type BexOverviewResult = {
  rpcEndpoint: string;
  checkedAddress: string;
  moderatorAddress: string;
  nextExchangeId: string;
  isAdmin: boolean;
};

interface BexExtension {
  readonly bex: {
    readonly moderatorAddress: () => Promise<string>;
    readonly nextExchangeId: () => Promise<string>;
    readonly isAdmin: (address: string) => Promise<boolean>;
  };
}

const QueryModeratorAddressRequest = {
  encode(): Uint8Array {
    return new Uint8Array();
  },
};

const QueryModeratorAddressResponse = {
  decode(input: Uint8Array): { moderatorAddress: string } {
    const reader = new BinaryReader(input);
    let moderatorAddress = "";

    while (reader.pos < reader.len) {
      const tag = reader.uint32();
      switch (tag >>> 3) {
        case 1:
          moderatorAddress = reader.string();
          break;
        default:
          reader.skipType(tag & 7);
      }
    }

    return { moderatorAddress };
  },
};

const QueryNextExchangeIdRequest = {
  encode(): Uint8Array {
    return new Uint8Array();
  },
};

const QueryNextExchangeIdResponse = {
  decode(input: Uint8Array): { id: string } {
    const reader = new BinaryReader(input);
    let id = "";

    while (reader.pos < reader.len) {
      const tag = reader.uint32();
      switch (tag >>> 3) {
        case 1:
          id = reader.string();
          break;
        default:
          reader.skipType(tag & 7);
      }
    }

    return { id };
  },
};

const QueryIsAdminRequest = {
  encode(address: string): Uint8Array {
    const writer = new BinaryWriter();
    if (address) writer.uint32(10).string(address);
    return writer.finish();
  },
};

const QueryIsAdminResponse = {
  decode(input: Uint8Array): { isAdmin: boolean } {
    const reader = new BinaryReader(input);
    let isAdmin = false;

    while (reader.pos < reader.len) {
      const tag = reader.uint32();
      switch (tag >>> 3) {
        case 1:
          isAdmin = reader.bool();
          break;
        default:
          reader.skipType(tag & 7);
      }
    }

    return { isAdmin };
  },
};

function setupBexExtension(base: QueryClient): BexExtension {
  const rpc = createProtobufRpcClient(base);

  return {
    bex: {
      moderatorAddress: async () => {
        const response = await rpc.request(
          "guru.bex.v1.Query",
          "ModeratorAddress",
          QueryModeratorAddressRequest.encode(),
        );
        return QueryModeratorAddressResponse.decode(response).moderatorAddress;
      },
      nextExchangeId: async () => {
        const response = await rpc.request(
          "guru.bex.v1.Query",
          "NextExchangeId",
          QueryNextExchangeIdRequest.encode(),
        );
        return QueryNextExchangeIdResponse.decode(response).id;
      },
      isAdmin: async (address: string) => {
        const response = await rpc.request(
          "guru.bex.v1.Query",
          "IsAdmin",
          QueryIsAdminRequest.encode(address),
        );
        return QueryIsAdminResponse.decode(response).isAdmin;
      },
    },
  };
}

export async function queryBexOverview(input: BexOverviewInput): Promise<BexOverviewResult> {
  const tendermintClient = await Tendermint37Client.connect(input.rpcEndpoint);

  try {
    const queryClient = QueryClient.withExtensions(tendermintClient, setupBexExtension);

    const [moderatorAddress, nextExchangeId, isAdmin] = await Promise.all([
      queryClient.bex.moderatorAddress(),
      queryClient.bex.nextExchangeId(),
      queryClient.bex.isAdmin(input.checkedAddress),
    ]);

    return {
      rpcEndpoint: input.rpcEndpoint,
      checkedAddress: input.checkedAddress,
      moderatorAddress,
      nextExchangeId,
      isAdmin,
    };
  } finally {
    tendermintClient.disconnect();
  }
}
