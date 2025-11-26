export function isUnauthorizedError(error: Error): boolean {
  return /^401: .*Unauthorized/.test(error.message);
}

export function formatWalletAddress(address: string | null | undefined): string {
  if (!address) return "Not connected";
  return `${address.slice(0, 6)}...${address.slice(-4)}`;
}

export function formatCrypto(amount: string | number | null | undefined): string {
  if (!amount) return "0.0000";
  const num = typeof amount === "string" ? parseFloat(amount) : amount;
  return num.toFixed(4);
}

export function formatOdds(odds: string | number): string {
  const num = typeof odds === "string" ? parseFloat(odds) : odds;
  if (num >= 2) {
    return `+${Math.round((num - 1) * 100)}`;
  }
  return `-${Math.round(100 / (num - 1))}`;
}

export function calculatePotentialPayout(amount: number, odds: number): number {
  return amount * odds;
}
