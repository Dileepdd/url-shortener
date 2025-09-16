const ALPHABET =
  "0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ";
export function encodeBase62(n: bigint | number): string {
  let num = BigInt(n);
  if (num === 0n) return "0";
  let s = "";
  while (num > 0n) {
    const rem = Number(num % 62n);
    s = ALPHABET[rem] + s;
    num = num / 62n;
  }
  return s;
}
