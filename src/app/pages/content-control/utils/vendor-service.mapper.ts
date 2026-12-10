import type {
  VendorServiceApiItem,
  VendorServiceCard,
  VendorServiceDetails,
} from '../models/content-control.models';

export function formatVendorServiceDisplayName(
  serviceTypeLabel: string,
  vendorName: string,
): string {
  const type = serviceTypeLabel.trim();
  const name = vendorName.trim();
  if (!type) return name;
  if (!name) return type;
  return `${type}-${name}`;
}

export function mapVendorServiceApiItemToCard(
  item: VendorServiceApiItem,
): VendorServiceCard {
  return {
    id: item.id,
    vendorId: item.vendor_id,
    displayName: formatVendorServiceDisplayName(
      item.service_type_label,
      item.vendor.name,
    ),
    logoUrl: item.vendor.logo,
    isActive: item.status === 'active',
    serviceType: item.service_type,
    serviceTypeLabel: item.service_type_label,
    statusLabel: item.status_label,
    vendorName: item.vendor.name,
  };
}

export function mapVendorServiceApiItemToDetails(
  item: VendorServiceApiItem,
): VendorServiceDetails {
  return {
    id: item.id,
    vendorId: item.vendor_id,
    displayName: formatVendorServiceDisplayName(
      item.service_type_label,
      item.vendor.name,
    ),
    vendorName: item.vendor.name,
    serviceType: item.service_type,
    serviceTypeLabel: item.service_type_label,
    status: item.status,
    statusLabel: item.status_label,
    isActive: item.status === 'active',
    logoUrl: item.vendor.logo,
    createdAt: item.created_at,
    updatedAt: item.updated_at,
  };
}
