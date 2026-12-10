export const USER_ROLES = {
  SUPER_ADMIN: 'super_admin',
  CORPORATE_ADMIN: 'corporate_admin',
} as const;

export const POLICY_LIST_PATHS = {
  SUPER_ADMIN: '/alma/expense/policy',
  CORPORATE_ADMIN: '/corporate/expense/policy',
  STAFF: '/staff/expense/policy',
} as const;

export const TRANSLATION_KEYS = {
  ADD_TITLE: 'ADD_EXPENSE_POLICY',
  EDIT_TITLE: 'EDIT_EXPENSE_POLICY',
  FIELD_REQUIRED: 'FIELD_REQUIRED',
  SAVING: 'SAVING',
  SAVE: 'SAVE',
  CREATED: 'POLICY_CREATED_SUCCESSFULLY',
  UPDATED: 'POLICY_UPDATED_SUCCESSFULLY',
  CREATE_FAILED: 'FAILED_TO_CREATE_POLICY',
  UPDATE_FAILED: 'FAILED_TO_UPDATE_POLICY',
  LOAD_FAILED: 'FAILED_TO_LOAD_POLICY',
  FORM_META_FAILED: 'FAILED_TO_LOAD_FORM_META',
} as const;

export const FALLBACK_MESSAGES = {
  FIELD_REQUIRED: 'This field is required',
  CREATED: 'Policy created successfully',
  UPDATED: 'Policy updated successfully',
  CREATE_FAILED: 'Failed to create policy',
  UPDATE_FAILED: 'Failed to update policy',
  LOAD_FAILED: 'Failed to load policy',
  FORM_META_FAILED: 'Failed to load form options',
} as const;

export const CORPORATE_ADMINS_QUERY = {
  PAGE: 1,
  PER_PAGE: 500,
  IS_ACTIVE: true,
} as const;

export const FORM_FIELDS = {
  CORPORATE: 'corporate',
  NAME: 'expense_policy_name',
  CATEGORY: 'expense_policy_category',
  RECEIPT_REQUIRED: 'receipt_required',
  STATUS_TOGGLE: 'expense_policy_type',
  APPROVAL_SETTINGS: 'approval_settings',
  AUTO_APPROVAL_ENABLED: 'auto_approval_enabled',
  AUTO_APPROVAL_THRESHOLD: 'auto_approval_threshold_amount',
  APPROVAL_TIMELINE: 'approval_timeline',
  APPROVAL_FLOW_TYPE: 'approval_flow_type',
  APPROVER_ASSIGNMENT: 'approver_assignment',
  REIMBURSEMENT_SETTINGS: 'reimbursement_settings',
  REIMBURSEMENT_MODE: 'reimbursement_mode',
  REIMBURSEMENT_TIMELINE: 'reimbursement_timeline',
  REIMBURSEMENT_ENABLED: 'reimbursement_enabled',
} as const;
