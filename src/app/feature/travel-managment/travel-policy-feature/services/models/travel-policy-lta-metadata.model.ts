export interface TravelPolicyLtaMetadata {
  lta_period?: string;
  lta_sectors_allowed?: number;
}

export interface SectorsPolicyFormValue {
  enabled: boolean;
  lta_period?: string;
  lta_sectors_allowed?: string | number;
}
