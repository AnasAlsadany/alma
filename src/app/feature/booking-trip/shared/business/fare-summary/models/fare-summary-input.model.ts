/** Neutral DTOs for `app-fare-summary` (not tied to flight booking). */
export type BaseFare = Record<string, number | undefined>;

export interface OtherService {
  name: string;
  amount: number;
  id?: string;
}

export interface Discount {
  percentage: number;
  amount: number;
}
