import { DirectEthSecp256k1HdWallet } from "@cosmjs/proto-signing";

import { queryBankBalances } from "@/lib/bankQuery";

export type SignerOverview = {
  address: string;
  balances: { denom: string; amount: string }[];
};

/**
 * Derive signer address from mnemonic and load bank balances (server-side only).
 */
export async function getSignerOverview(input: {
  rpcEndpoint: string;
  mnemonic: string;
  addressPrefix: string;
}): Promise<SignerOverview> {
  const wallet = await DirectEthSecp256k1HdWallet.fromMnemonic(input.mnemonic, {
    prefix: input.addressPrefix,
  });
  const [account] = await wallet.getAccounts();
  const address = account.address;
  const { balances } = await queryBankBalances({ rpcEndpoint: input.rpcEndpoint, address });
  return { address, balances };
}
