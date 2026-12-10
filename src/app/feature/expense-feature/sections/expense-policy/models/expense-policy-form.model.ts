import { FormControl } from '@angular/forms';
import { FORM_FIELDS } from '../constants/expense-policy.constants';

export type FormFieldName = (typeof FORM_FIELDS)[keyof typeof FORM_FIELDS];

export interface ExpensePolicyFormControls {
  [FORM_FIELDS.CORPORATE]: FormControl<string | number>;
  [FORM_FIELDS.NAME]: FormControl<string>;
  [FORM_FIELDS.CATEGORY]: FormControl<string | number>;
  [FORM_FIELDS.RECEIPT_REQUIRED]: FormControl<boolean>;
  [FORM_FIELDS.STATUS_TOGGLE]: FormControl<boolean>;
  [FORM_FIELDS.APPROVAL_SETTINGS]: FormControl<boolean>;
  [FORM_FIELDS.AUTO_APPROVAL_ENABLED]: FormControl<boolean>;
  [FORM_FIELDS.AUTO_APPROVAL_THRESHOLD]: FormControl<string | number>;
  [FORM_FIELDS.APPROVAL_TIMELINE]: FormControl<string | number>;
  [FORM_FIELDS.APPROVAL_FLOW_TYPE]: FormControl<string>;
  [FORM_FIELDS.APPROVER_ASSIGNMENT]: FormControl<string | number>;
  [FORM_FIELDS.REIMBURSEMENT_SETTINGS]: FormControl<boolean>;
  [FORM_FIELDS.REIMBURSEMENT_MODE]: FormControl<string>;
  [FORM_FIELDS.REIMBURSEMENT_TIMELINE]: FormControl<string | number>;
  [FORM_FIELDS.REIMBURSEMENT_ENABLED]: FormControl<boolean>;
}

export interface ApiErrorBody {
  error?: {
    message?: string;
  };
}
