export interface VendorServiceOption {
  value: string;
  label: string;
}

export interface VendorOption {
  id: number;
  name: string;
  logo: string | null;

  vendor_service_id?: number;
}

export interface VendorServiceOptionsData {
  service_types?: VendorServiceOption[];
  vendors?: VendorOption[];
}

export interface VendorServiceOptionsApiResponse {
  success: boolean;
  message: string;
  data: VendorServiceOptionsData;
}

export interface VendorServiceSelectItem {
  id: number;
  name: string;
}

export interface VendorServicesSelectApiResponse {
  success: boolean;
  message: string;
  data: VendorServiceSelectItem[];
}

export interface ContentControlSidebarCategory {
  id: string;
  label: string;
  icon: string;
}

export interface VendorServiceApiVendor {
  id: number;
  name: string;
  logo: string | null;
}

export interface VendorServiceApiItem {
  id: number;
  vendor_id: number;
  service_type: string;
  service_type_label: string;
  status: string;
  status_label: string;
  vendor: VendorServiceApiVendor;
  created_at: string;
  updated_at: string;
}

export interface VendorServicesListMeta {
  current_page: number;
  last_page: number;
  per_page: number;
  total: number;
  from: number | null;
  to: number | null;
}

export interface VendorServicesListQueryParams {
  page?: number;
  per_page?: number;
  search?: string;
  service_type?: string;
  status?: string;
  corporate_admin_id?: number | string;
}

export interface VendorServicesListApiResponse {
  success: boolean;
  message: string;
  data: VendorServiceApiItem[];
  meta: VendorServicesListMeta;
}

export interface CreateVendorServicePayload {
  vendor_id: number;
  service_type: string;
  status: 'active' | 'inactive';
}

export type UpdateVendorServicePayload = CreateVendorServicePayload;

export interface CreateVendorServiceApiResponse {
  success: boolean;
  message: string;
  data: VendorServiceApiItem;
}

export interface VendorServiceDetailApiResponse {
  success: boolean;
  message: string;
  data: VendorServiceApiItem;
}

/** Details view for vendor-service page. */
export interface VendorServiceDetails {
  id: number;
  vendorId: number;
  displayName: string;
  vendorName: string;
  serviceType: string;
  serviceTypeLabel: string;
  status: string;
  statusLabel: string;
  isActive: boolean;
  logoUrl: string | null;
  createdAt: string;
  updatedAt: string;
}

/** Card row for vendors list grid (`Flight-Amadeus`). */
export interface VendorServiceCard {
  id: number;
  vendorId: number;
  displayName: string;
  logoUrl: string | null;
  isActive: boolean;
  serviceType: string;
  serviceTypeLabel: string;
  statusLabel: string;
  vendorName: string;
}

export interface CorporateApiItem {
  id: number;
  name: string;
  email: string;
  is_active: boolean;
  company_name: string | null;
}

export interface CorporatesListQueryParams {
  status?: 'all' | 'active' | 'inactive';
  search?: string;
  page?: number;
  per_page?: number;
}

export interface CorporatesListApiResponse {
  success: boolean;
  message: string;
  data: CorporateApiItem[];
  meta?: VendorServicesListMeta;
}

export interface AssignCorporateVendorServicesPayload {
  corporate_admin_id: number;
  vendor_service_ids: number[];
}

export interface AssignCorporateVendorServicesApiResponse {
  success: boolean;
  message: string;
  data?: unknown;
}

export type UnassignCorporateVendorServicesPayload = AssignCorporateVendorServicesPayload;

export type UnassignCorporateVendorServicesApiResponse = AssignCorporateVendorServicesApiResponse;

export interface DeleteVendorServiceApiResponse {
  success: boolean;
  message: string;
}
