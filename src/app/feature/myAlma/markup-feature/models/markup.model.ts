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

export interface MarkupCorporateOption {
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
