export enum CabsType {
  Transfer = 'transfer',
  Rental = 'rental',
}

/** Normalize API / store / query values to `CabsType` (defaults to rental). */
export function toCabsType(value: string | undefined | null): CabsType {
  const s = String(value ?? '').trim().toLowerCase();
  if (s === CabsType.Transfer) {
    return CabsType.Transfer;
  }
  return CabsType.Rental;
}
