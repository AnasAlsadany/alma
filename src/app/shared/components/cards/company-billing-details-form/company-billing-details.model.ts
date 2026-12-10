export interface CompanyBillingPrefill {
  billingEntity?: string;
  costCenter?: string;
}

export interface CompanyBillingFormValue {
  billingEntity: string;
  costCenter: string;
  reasonForTravel: string;
  travelerRemarks: string;
  billToClient: boolean;
}

export interface BillingEntityApiDto {
  cost_center?: {
    id?: number;
    code?: string;
    name?: string;
    budget?: string;
    amount?: string;
  };
  invoice_profile?: {
    id?: number;
    display_name?: string;
    billing_entity_name?: string;
    billing_entity_code?: string;
    billing_address?: string;
    currency?: string;
    commercial_registry_number?: string;
    vat_number?: string;
    tax_description?: string;
    address_summary?: string;
    logo_url?: string;
    contact_work_email?: string;
  };
}

export function formatCostCenterDisplay(costCenter?: {
  code?: string;
  name?: string;
}): string {
  if (!costCenter) return '';

  const code = costCenter.code?.trim();
  const name = costCenter.name?.trim();

  if (code && name) return `${code} - ${name}`;
  return name || code || '';
}

export function mapBillingEntityToPrefill(
  billing?: BillingEntityApiDto | null,
): CompanyBillingPrefill | null {
  if (!billing) return null;

  const billingEntity =
    billing.invoice_profile?.billing_entity_name?.trim() ||
    billing.invoice_profile?.display_name?.trim() ||
    '';
  const costCenter = formatCostCenterDisplay(billing.cost_center);

  return {
    billingEntity: billingEntity || '-',
    costCenter: costCenter || '-',
  };
}
