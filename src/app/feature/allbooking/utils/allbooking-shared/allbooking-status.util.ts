/** CSS class for the status badge in the bookings table. */
export function resolveBookingStatusClass(status: string): string {
  const statusLower = status?.trim().toLowerCase() ?? '';

  switch (statusLower) {
    case 'draft':
    case 'hold':
      return 'status-draft';
    case 'pending':
      return 'status-pending';
    case 'in_progress':
    case 'in progress':
      return 'status-in-progress';
    case 'cancelled':
      return 'status-cancelled';
    case 'completed':
      return 'status-completed';
    case 'booked':
    case 'confirmed':
      return 'status-booked';
    case 'declined':
    case 'rejected':
      return 'status-declined';
    default:
      return 'status-default';
  }
}
