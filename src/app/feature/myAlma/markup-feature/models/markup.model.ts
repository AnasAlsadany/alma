export type MarkupTabType =
  | 'FLIGHT'
  | 'HOTEL'
  | 'CAB'
  | 'TRAIN'
  | 'CRUISE'
  | 'HOLIDAYS'
  | 'VISA'
  | 'INSURANCE'
  | 'ESIM'
  | 'EXCURSION'
  | 'CORPORATE';

export type MarkupEditType =
  | 'flight'
  | 'hotel'
  | 'cab'
  | 'train'
  | 'cruise'
  | 'holidays'
  | 'visa'
  | 'insurance'
  | 'esim'
  | 'excursion'
  | 'corporate';

export type MarkupAmountType = 'flat' | 'range';

export type MarkupAmountUnit = 'SAR' | '%';

export interface MarkupConfig {
  id: string;
  name: string;
}

export interface MarkupFormCommon {
  provider: string;
  country: string;
  station: string;
  markupType: MarkupAmountType;
  amount: string;
  amountUnit: MarkupAmountUnit;
}

export interface MarkupRow {
  id: string;
  ruleId?: string;
  isException?: boolean;
  tripType?: string;
  supplier: string;
  airlines?: string;
  fairClass?: string;
  sector?: string;
  city?: string;
  station?: string;
  country?: string;
  duration?: string;
  roomCategory?: string;
  markup: string;
  excursionType?: string;
  category?: string;
  dataPlan?: string;
}

export interface MarkupRowFormValue extends MarkupFormCommon {
  id?: string;
  tripType?: string;
  airline?: string;
  airlines?: string;
  fairClass?: string;
  sector?: string;
  city?: string;
  supplier?: string;
}

export interface MarkupListFormValue {
  flight: MarkupRowFormValue[];
  hotel: MarkupRowFormValue[];
  cab: MarkupRowFormValue[];
  train: MarkupRowFormValue[];
  cruise: MarkupRowFormValue[];
  holidays: MarkupRowFormValue[];
  visa: MarkupRowFormValue[];
  insurance: MarkupRowFormValue[];
  esim: MarkupRowFormValue[];
  excursion: MarkupRowFormValue[];
  corporate: MarkupRowFormValue[];
}

export interface MarkupExceptionFormValue {
  category: string;
  provider: string;
  airlineName: string;
  fairClass: string;
  sectorFrom: string;
  sectorTo: string;
  sectorsList: string[];
  markupType: MarkupAmountType;
  amount: string;
  amountUnit: MarkupAmountUnit;
}

export interface MarkupApiResponse<T> {
  success: boolean;
  data?: T;
  message?: string;
}

export interface MarkupListParams {
  configId?: string;
  type?: MarkupTabType;
  page?: number;
  perPage?: number;
}

export interface MarkupTableColumn {
  key: string;
  label: string;
  sortable?: boolean;
}

export interface MarkupFilterState {
  searchTerm: string;
  configName: string;
}

export type MarkupViewStatus = 'idle' | 'loading' | 'success' | 'empty' | 'error';

/* ---------- API contracts ---------- */

export interface MarkupSelectOption {
  value: string;
  label: string;
}

export interface MarkupServiceOption extends MarkupSelectOption {
  implemented: boolean;
}

export interface MarkupOptions {
  services: MarkupServiceOption[];
  flightTripTypes: MarkupSelectOption[];
  markupTypes: MarkupSelectOption[];
  markupUnits: MarkupSelectOption[];
}

export interface MarkupCorporate {
  id: string;
  name: string;
}

export interface MarkupProfile {
  id: string;
  name: string;
  corporateId: string;
  corporateName: string;
  rulesCount: number;
  isActive: boolean;
}

export interface MarkupRuleExceptionDto {
  id?: string | number;
  exceptionCategory?: string;
  supplier?: string;
  airline?: string;
  fareClass?: string;
  markupType?: string;
  markupUnit?: string;
  amount?: number | string;
  sector?: string;
}

export interface MarkupRuleDto {
  id?: string | number;
  serviceType?: string;
  tripType?: string;
  tripTypeLabel?: string;
  supplier?: string;
  airline?: string;
  fareClass?: string;
  sector?: string;
  city?: string;
  country?: string;
  station?: string;
  duration?: string;
  roomCategory?: string;
  excursionType?: string;
  category?: string;
  dataPlan?: string;
  markupType?: string;
  markupUnit?: string;
  amount?: number | string;
  markupDisplay?: string;
  rangeMin?: number | string | null;
  rangeMax?: number | string | null;
  exceptions?: MarkupRuleExceptionDto[];
}

export interface MarkupServiceRulesDto {
  service?: string;
  implemented?: boolean;
  rules?: MarkupRuleDto[];
}

export interface MarkupRuleExceptionPayload {
  exception_category: string;
  supplier: string;
  airline: string;
  fare_class: string;
  markup_type: MarkupAmountType;
  markup_unit: 'sar' | 'percent';
  amount: number;
}

export interface MarkupRulePayload {
  service_type: string;
  kind: 'default';
  trip_type?: string;
  supplier?: string;
  airline?: string;
  fare_class?: string;
  sector?: string;
  markup_type: MarkupAmountType;
  markup_unit: 'sar' | 'percent';
  amount: number;
  range_min?: number;
  range_max?: number;
  exceptions?: MarkupRuleExceptionPayload[];
}

export interface CreateMarkupProfilePayload {
  name: string;
  corporate_id: string | number;
  rules: MarkupRulePayload[];
}

export interface UpdateMarkupProfilePayload {
  name?: string;
  corporate_id?: string | number;
  is_active?: boolean;
}
