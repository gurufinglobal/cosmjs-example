import { StdFee } from "@cosmjs/amino";
import { Int53 } from "@cosmjs/math";
import { DirectEthSecp256k1HdWallet } from "@cosmjs/proto-signing";
import { EncodeObject, makeAuthInfoBytes, makeSignDoc } from "@cosmjs/proto-signing";
import { SigningStargateClient } from "@cosmjs/stargate";
import { fromBase64 } from "@cosmjs/encoding";
import { PubKey } from "cosmjs-types/cosmos/crypto/secp256k1/keys";
import { SignMode } from "cosmjs-types/cosmos/tx/signing/v1beta1/signing";
import { TxRaw } from "cosmjs-types/cosmos/tx/v1beta1/tx";
import { Any } from "cosmjs-types/google/protobuf/any";

/**
 * Build protobuf Any for guru ethsecp256k1 pubkey.
 * Wire format matches cosmos.crypto.secp256k1.PubKey (field `key`); only typeUrl differs.
 */
export function encodeGuruEthPubkeyAny(rawCompressedPubkey: Uint8Array, typeUrl: string): Any {
  const normalized = typeUrl.trim().startsWith("/") ? typeUrl.trim() : `/${typeUrl.trim()}`;
  const pubkeyProto = PubKey.fromPartial({ key: rawCompressedPubkey });
  return Any.fromPartial({
    typeUrl: normalized,
    value: Uint8Array.from(PubKey.encode(pubkeyProto).finish()),
  });
}

/**
 * Sign with DirectEthSecp256k1HdWallet using the correct pubkey type URL before signing.
 * Post-sign patching of AuthInfo breaks signature verification.
 */
export async function buildSignedTxRawEthDirect(params: {
  signingClient: SigningStargateClient;
  wallet: DirectEthSecp256k1HdWallet;
  signerAddress: string;
  messages: readonly EncodeObject[];
  fee: StdFee;
  memo: string;
  ethPubkeyTypeUrl: string;
  timeoutHeight?: bigint;
}): Promise<TxRaw> {
  const { signingClient, wallet, signerAddress, messages, fee, memo, ethPubkeyTypeUrl, timeoutHeight } =
    params;

  const accountFromSigner = (await wallet.getAccounts()).find((a) => a.address === signerAddress);
  if (!accountFromSigner) {
    throw new Error(`Signer address ${signerAddress} not found in wallet`);
  }

  const { accountNumber, sequence } = await signingClient.getSequence(signerAddress);
  const chainId = await signingClient.getChainId();

  const txBodyEncodeObject = {
    typeUrl: "/cosmos.tx.v1beta1.TxBody" as const,
    value: {
      messages: [...messages],
      memo,
      timeoutHeight,
    },
  };
  const bodyBytes = signingClient.registry.encode(txBodyEncodeObject);

  const pubkeyAny = encodeGuruEthPubkeyAny(accountFromSigner.pubkey, ethPubkeyTypeUrl);
  const gasLimit = Int53.fromString(fee.gas).toNumber();
  const authInfoBytes = makeAuthInfoBytes(
    [{ pubkey: pubkeyAny, sequence }],
    fee.amount,
    gasLimit,
    undefined,
    undefined,
    SignMode.SIGN_MODE_DIRECT,
  );

  const signDoc = makeSignDoc(bodyBytes, authInfoBytes, chainId, accountNumber);
  const { signature, signed } = await wallet.signDirect(signerAddress, signDoc);

  return TxRaw.fromPartial({
    bodyBytes: signed.bodyBytes,
    authInfoBytes: signed.authInfoBytes,
    signatures: [fromBase64(signature.signature)],
  });
}
