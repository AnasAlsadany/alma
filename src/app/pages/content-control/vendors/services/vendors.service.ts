import { Injectable, inject } from '@angular/core';
import type { Vendor, VendorFormValue } from '../models/vendor.model';
import { MOCK_VENDORS } from './vendors.mock';

/**
 * Vendors API / data layer. In production, replace with HTTP client.
 */
@Injectable({ providedIn: 'root' })
export class VendorsService {
  private readonly mock = [...MOCK_VENDORS];

  getVendors(): Vendor[] {
    return [...this.mock];
  }

  getVendorById(id: string): Vendor | undefined {
    return this.mock.find((v) => v.id === id);
  }

  addVendor(value: VendorFormValue): Vendor {
    const id = `v${Date.now()}`;
    const now = new Date().toISOString();
    const vendor: Vendor = {
      ...value,
      id,
      location: value.city ? `${value.city}, ${value.country}` : value.country,
      createdAt: now,
      updatedAt: now,
    };
    this.mock.push(vendor);
    return vendor;
  }

  updateVendor(id: string, value: VendorFormValue): Vendor | undefined {
    const index = this.mock.findIndex((v) => v.id === id);
    if (index === -1) return undefined;
    const existing = this.mock[index];
    const updated: Vendor = {
      ...existing,
      ...value,
      id: existing.id,
      location: value.city ? `${value.city}, ${value.country}` : value.country,
      updatedAt: new Date().toISOString(),
    };
    this.mock[index] = updated;
    return updated;
  }

  deleteVendor(id: string): boolean {
    const index = this.mock.findIndex((v) => v.id === id);
    if (index === -1) return false;
    this.mock.splice(index, 1);
    return true;
  }
}
