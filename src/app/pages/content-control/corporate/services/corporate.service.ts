import { Injectable } from '@angular/core';
import type { Corporate } from '../models/corporate.model';
import { MOCK_CORPORATES } from './corporate.mock';

@Injectable({ providedIn: 'root' })
export class CorporateService {
  private corporates: Corporate[] = [...MOCK_CORPORATES];

  getCorporates(): Corporate[] {
    return [...this.corporates];
  }

  getCorporateById(id: string): Corporate | undefined {
    return this.corporates.find((c) => c.id === id);
  }

  assignVendors(corporateId: string, vendorIds: string[]): Corporate | undefined {
    const corp = this.corporates.find((c) => c.id === corporateId);
    if (!corp) return undefined;
    const updated: Corporate = {
      ...corp,
      assignedVendorIds: [...new Set([...corp.assignedVendorIds, ...vendorIds])],
    };
    this.corporates = this.corporates.map((c) => (c.id === corporateId ? updated : c));
    return updated;
  }
}
