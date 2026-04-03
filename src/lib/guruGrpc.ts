import { QueryClient, createProtobufRpcClient } from "@cosmjs/stargate";
import { Tendermint37Client } from "@cosmjs/tendermint-rpc";

/**
 * Run a single gRPC-style query against the Tendermint RPC protobuf bridge.
 */
export async function guruGrpcRequest(input: {
  rpcEndpoint: string;
  /** e.g. "guru.feemarket.v1.Query" */
  service: string;
  /** RPC method name, e.g. "Params" */
  method: string;
  requestBytes: Uint8Array;
}): Promise<Uint8Array> {
  const tendermintClient = await Tendermint37Client.connect(input.rpcEndpoint);
  try {
    const queryClient = new QueryClient(tendermintClient);
    const rpc = createProtobufRpcClient(queryClient);
    return await rpc.request(input.service, input.method, input.requestBytes);
  } finally {
    tendermintClient.disconnect();
  }
}
