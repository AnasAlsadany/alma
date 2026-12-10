export interface EligibleEmployeeApi {
  id: number;
  name?: string;
  full_name?: string;
  email?: string;
}

export interface GradeApi {
  id: number;
  name?: string;
}

export type PolicyEligibilityType = 'employee' | 'grade' | 'classification';

export interface PolicyEligibilityItem {
  type: PolicyEligibilityType;
  id: number;
}

export interface SavePolicyEligibilityPayload {
  eligibilities: PolicyEligibilityItem[];
}

export interface PolicyEligibilityApiResponse<T = unknown> {
  status?: boolean;
  success?: boolean;
  message?: string;
  data?: T;
}
