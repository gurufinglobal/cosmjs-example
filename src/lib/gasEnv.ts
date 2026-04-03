/** Normalize GAS_PRICE env: numeric-only values get TX_FEE_DENOM appended. */
export function normalizeGasPriceFromEnv(rawGasPrice: string, fallbackDenom: string): string {
  const trimmed = rawGasPrice.trim().replace(/^['"]|['"]$/g, "");
  const compact = trimmed.replace(/\s+/g, "");

  if (!compact) {
    throw new Error("GAS_PRICE is empty.");
  }

  if (/^\d+(\.\d+)?$/.test(compact)) {
    return `${compact}${fallbackDenom}`;
  }

  return compact;
}
