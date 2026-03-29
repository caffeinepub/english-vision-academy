export function nsToDate(ns: bigint): Date {
  return new Date(Number(ns / 1_000_000n));
}

export function nsToDateStr(ns: bigint): string {
  return nsToDate(ns).toLocaleDateString();
}

export function dateToNs(date: Date): bigint {
  return BigInt(date.getTime()) * 1_000_000n;
}

export function nowNs(): bigint {
  return dateToNs(new Date());
}

export function todayStr(): string {
  return new Date().toISOString().slice(0, 10);
}
