import type { Corporate } from '../corporate/models/corporate.model';
import type { CorporateApiItem } from '../models/content-control.models';

export function mapCorporateApiItemToCorporate(item: CorporateApiItem): Corporate {
  const isActive = item.is_active;

  return {
    id: String(item.id),
    name: item.name,
    email: item.email,
    companyName: item.company_name?.trim() || undefined,
    isActive,
    location: item.email,
    status: isActive ? 'active' : 'inactive',
    assignedVendorIds: [],
  };
}
