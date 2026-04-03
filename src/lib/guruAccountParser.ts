import { encodeEthSecp256k1Pubkey } from "@cosmjs/amino";
import type { Pubkey } from "@cosmjs/amino";
import { decodeOptionalPubkey } from "@cosmjs/proto-signing";
import { assert } from "@cosmjs/utils";
import { Uint64 } from "@cosmjs/math";
import type { Account } from "@cosmjs/stargate";
import { BaseAccount, ModuleAccount } from "cosmjs-types/cosmos/auth/v1beta1/auth";
import { PubKey } from "cosmjs-types/cosmos/crypto/secp256k1/keys";
import {
  BaseVestingAccount,
  ContinuousVestingAccount,
  DelayedVestingAccount,
  PeriodicVestingAccount,
} from "cosmjs-types/cosmos/vesting/v1beta1/vesting";
import type { Any } from "cosmjs-types/google/protobuf/any";

/**
 * Guru chain registers ethsecp256k1 pubkey as guru.crypto.v1.ethsecp256k1.PubKey.
 * CosmJS decodePubkey() does not know this type URL, so account queries fail unless we handle it here.
 * Wire encoding matches cosmos.crypto.secp256k1.PubKey (field `key`).
 */
const GURU_ETH_SECP_PUBKEY_TYPE_URL = "/guru.crypto.v1.ethsecp256k1.PubKey";

function decodeOptionalPubkeyWithGuru(pubkey: Any | undefined): Pubkey | null {
  if (!pubkey) {
    return null;
  }
  if (pubkey.typeUrl === GURU_ETH_SECP_PUBKEY_TYPE_URL) {
    const { key } = PubKey.decode(pubkey.value);
    return encodeEthSecp256k1Pubkey(key);
  }
  return decodeOptionalPubkey(pubkey);
}

function uint64FromProto(input: bigint | { toString(): string }): number {
  return Uint64.fromString(input.toString()).toNumber();
}

function accountFromBaseAccount(input: BaseAccount): Account {
  const { address, pubKey, accountNumber, sequence } = input;
  return {
    address,
    pubkey: decodeOptionalPubkeyWithGuru(pubKey),
    accountNumber: uint64FromProto(accountNumber),
    sequence: uint64FromProto(sequence),
  };
}

/**
 * Drop-in replacement for @cosmjs/stargate `accountFromAny` with Guru pubkey support.
 */
export function accountFromAnyWithGuru(input: Any): Account {
  const { typeUrl, value } = input;
  switch (typeUrl) {
    case "/cosmos.auth.v1beta1.BaseAccount":
      return accountFromBaseAccount(BaseAccount.decode(value));
    case "/cosmos.auth.v1beta1.ModuleAccount": {
      const baseAccount = ModuleAccount.decode(value).baseAccount;
      assert(baseAccount);
      return accountFromBaseAccount(baseAccount);
    }
    case "/cosmos.vesting.v1beta1.BaseVestingAccount": {
      const baseAccount = BaseVestingAccount.decode(value).baseAccount;
      assert(baseAccount);
      return accountFromBaseAccount(baseAccount);
    }
    case "/cosmos.vesting.v1beta1.ContinuousVestingAccount": {
      const baseAccount = ContinuousVestingAccount.decode(value).baseVestingAccount?.baseAccount;
      assert(baseAccount);
      return accountFromBaseAccount(baseAccount);
    }
    case "/cosmos.vesting.v1beta1.DelayedVestingAccount": {
      const baseAccount = DelayedVestingAccount.decode(value).baseVestingAccount?.baseAccount;
      assert(baseAccount);
      return accountFromBaseAccount(baseAccount);
    }
    case "/cosmos.vesting.v1beta1.PeriodicVestingAccount": {
      const baseAccount = PeriodicVestingAccount.decode(value).baseVestingAccount?.baseAccount;
      assert(baseAccount);
      return accountFromBaseAccount(baseAccount);
    }
    default:
      throw new Error(`Unsupported type: '${typeUrl}'`);
  }
}
