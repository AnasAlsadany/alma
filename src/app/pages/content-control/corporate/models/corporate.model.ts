export type CorporateStatus = 'active' | 'inactive';

export interface Corporate {
  id: string;
  name: string;
  email?: string;
  companyName?: string;
  isActive: boolean;
  location?: string;
  logoUrl?: string;
  country?: string;
  status: CorporateStatus;
  assignedVendorIds: string[];
  createdAt?: string;
}

export interface AssignVendorPayload {
  corporateId: string;
  vendorIds: string[];
}
