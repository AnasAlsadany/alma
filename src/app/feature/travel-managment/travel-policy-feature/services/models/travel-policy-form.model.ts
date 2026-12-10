export type PolicyKind = 'travel' | 'lta';

export interface AllowBudgetClassDetail {
  enabled: boolean;
  allow_budget_hours: number;
  allow_budget_amount: number;
  allow_class_hours: number;
  allow_class_value: string;
}
