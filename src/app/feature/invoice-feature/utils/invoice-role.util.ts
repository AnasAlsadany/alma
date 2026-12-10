export function isAdminRole(role: string | undefined): boolean {
  return role === 'super_admin';
}

export function isCorporateRole(role: string | undefined): boolean {
  return role === 'corporate_admin';
}

export function getInvoiceListRoute(role: string | undefined): string {
  return isCorporateRole(role) ? '/corporate/invoice' : '/alma/invoice';
}

export function getInvoiceViewRoute(role: string | undefined, invoiceId: number | string): string[] {
  const base = isCorporateRole(role) ? '/corporate' : '/alma';
  return [`${base}/invoice/view`, String(invoiceId)];
}
