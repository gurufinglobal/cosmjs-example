import { StargateClient } from "@cosmjs/stargate";

export type BankBalancesResult = {
  rpcEndpoint: string;
  address: string;
  balances: { denom: string; amount: string }[];
};

/**
 * Query all bank balances for a bech32 address (read-only RPC).
 */
export async function queryBankBalances(input: {
  rpcEndpoint: string;
  address: string;
}): Promise<BankBalancesResult> {
  const client = await StargateClient.connect(input.rpcEndpoint);
  try {
    const coins = await client.getAllBalances(input.address);
    return {
      rpcEndpoint: input.rpcEndpoint,
      address: input.address,
      balances: coins.map((c) => ({ denom: c.denom, amount: c.amount })),
    };
  } finally {
    client.disconnect();
  }
}
