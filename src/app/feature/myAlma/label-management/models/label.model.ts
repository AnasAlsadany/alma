export interface Label {
  id: number;
  labelKey: string;
  labelValue: string;
  labelType: LabelType;
}

export type LabelType = 'Web' | 'Mobile' | 'Both';

export interface LabelFormValue {
  labelKey: string;
  labelValue: string;
  labelType: LabelType;
}

export interface LabelFilter {
  search: string;
  page: number;
  pageSize: number;
}

export interface LabelPageResult {
  items: Label[];
  total: number;
  from: number;
  to: number;
  lastPage: number;
}
