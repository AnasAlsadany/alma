const ALWAYS_ALLOWED = [
  '/corporate/notification',
  '/corporate/privacy-policy',
  '/corporate/terms',
  '/corporate/help-center',
  '/corporate/getting-started',
  '/corporate/totp-setup',
  '/corporate/totp-management',
];

/** Longest matching prefix wins. `null` means the page stays closed for a switched TMC. */
const ROUTE_PERMISSIONS: { prefix: string; permission: string | null }[] = [
  { prefix: '/corporate/booking-trip', permission: 'bookings.manage' },
  { prefix: '/corporate/my-trips', permission: 'bookings.manage' },
  { prefix: '/corporate/tickets', permission: 'bookings.manage' },
  { prefix: '/corporate/active-bookings', permission: 'bookings.manage' },
  { prefix: '/corporate/ground-service', permission: 'bookings.manage' },
  { prefix: '/corporate/offline-booking', permission: 'bookings.manage' },
  { prefix: '/corporate/allbooking', permission: 'bookings.manage' },
  { prefix: '/corporate/travel-policy', permission: 'policies.manage' },
  { prefix: '/corporate/trip-purpose', permission: 'departments.manage' },
  { prefix: '/corporate/travel-insurance', permission: 'bookings.manage' },
  { prefix: '/corporate/reward-program', permission: 'policies.manage' },
  { prefix: '/corporate/expense/policy', permission: 'policies.manage' },
  { prefix: '/corporate/edit-employee', permission: 'departments.manage' },
  { prefix: '/corporate/add-employee', permission: 'departments.manage' },
  { prefix: '/corporate/employee', permission: 'departments.manage' },
  { prefix: '/corporate/classification', permission: 'departments.manage' },
  { prefix: '/corporate/cost-center-details', permission: 'departments.manage' },
  { prefix: '/corporate/edit-cost-center', permission: 'departments.manage' },
  { prefix: '/corporate/add-cost-center', permission: 'departments.manage' },
  { prefix: '/corporate/cost-center', permission: 'departments.manage' },
  { prefix: '/corporate/role', permission: 'departments.manage' },
  { prefix: '/corporate/hierarchy', permission: 'departments.manage' },
  { prefix: '/corporate/department-allocation-details', permission: 'reports.view' },
  { prefix: '/corporate/edit-department-budget', permission: 'reports.view' },
  { prefix: '/corporate/edit-user-budget', permission: 'reports.view' },
  { prefix: '/corporate/user-budget-details', permission: 'reports.view' },
  { prefix: '/corporate/add-budget', permission: 'reports.view' },
  { prefix: '/corporate/budget', permission: 'reports.view' },
  { prefix: '/corporate/dashboard', permission: 'reports.view' },
  { prefix: '/corporate/approval-flow', permission: 'approvals.manage' },
  { prefix: '/corporate/approval-queue', permission: 'approvals.manage' },
  { prefix: '/corporate/wallet', permission: 'wallet.view' },
  { prefix: '/corporate/payment', permission: 'wallet.view' },
  { prefix: '/corporate/reports', permission: 'reports.view' },
  { prefix: '/corporate/edit-invoice-profile', permission: 'reports.view' },
  { prefix: '/corporate/add-invoice-profile', permission: 'reports.view' },
  { prefix: '/corporate/invoice-profile', permission: 'reports.view' },
  { prefix: '/corporate/invoice', permission: 'reports.view' },
  { prefix: '/corporate/expense/report', permission: 'reports.view' },
  { prefix: '/corporate/concierge-chat-details', permission: 'concierge.manage' },
  { prefix: '/corporate/concierge-chat', permission: 'concierge.manage' },
  { prefix: '/corporate/customer-support', permission: null },
  { prefix: '/corporate/contact-us', permission: null },
  { prefix: '/corporate/view-sos-request', permission: 'concierge.manage' },
  { prefix: '/corporate/sos', permission: 'concierge.manage' },
  { prefix: '/corporate/chat', permission: null },
  { prefix: '/corporate/company-profile', permission: null },
  { prefix: '/corporate/profile', permission: null },
  { prefix: '/corporate/expense/managment', permission: 'reports.view' },
  { prefix: '/corporate/expense/reimbursement', permission: 'reports.view' },
];

export function tmcCanOpenCorporateUrl(url: string, can: (key: string) => boolean): boolean {
  const path = (url.split('?')[0] || '/').replace(/\/+$/, '') || '/';
  if (path === '/corporate') {
    return true;
  }
  if (ALWAYS_ALLOWED.some((prefix) => path === prefix || path.startsWith(`${prefix}/`))) {
    return true;
  }

  const match = ROUTE_PERMISSIONS
    .filter((rule) => path === rule.prefix || path.startsWith(`${rule.prefix}/`))
    .sort((a, b) => b.prefix.length - a.prefix.length)[0];

  if (!match || !match.permission) {
    return false;
  }
  return can(match.permission);
}
