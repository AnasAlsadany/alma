import {
  DashboardMetricDto,
  DashboardOverviewData,
  DashboardServiceData,
  DashboardServiceTopItemDto,
  MetricCardView,
  OverviewAdoptionView,
  OverviewBookingsView,
  OverviewMetricsView,
  ServiceBookingsView,
} from '../models/dashboard.model';

export type ServiceTopChartItem = {
  name: string;
  value: number;
  amount: number;
};

export type ServiceTableRow = Record<string, string | number>;

export function formatDashboardDate(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function resolvePeriodDates(
  period: string,
  daysFallback = 30,
): { date_from: string; date_to: string } {
  const match = /^last_(\d+)_days$/.exec(period);
  const days = match ? Number(match[1]) : daysFallback;
  const to = new Date();
  const from = new Date();
  from.setDate(to.getDate() - (Number.isFinite(days) ? days : daysFallback));

  return {
    date_from: formatDashboardDate(from),
    date_to: formatDashboardDate(to),
  };
}

export function findMetric(
  metrics: DashboardMetricDto[] | null | undefined,
  ...keys: string[]
): DashboardMetricDto | undefined {
  for (const key of keys) {
    const found = metrics?.find((metric) => metric.key === key);
    if (found) {
      return found;
    }
  }
  return undefined;
}

export function metricDisplayValue(
  metric: DashboardMetricDto | undefined,
  fallback: string | number = 'N/A',
): string | number {
  if (!metric) {
    return fallback;
  }
  if (!metric.available) {
    return 'N/A';
  }
  if (metric.formatted_value != null && metric.formatted_value !== '') {
    return metric.formatted_value;
  }
  if (metric.value == null) {
    if (metric.unit === 'days') {
      return '—';
    }
    if (metric.currency) {
      return '—';
    }
    return fallback === 'N/A' ? '—' : fallback;
  }
  return metric.value;
}

export function toMetricCard(
  metric: DashboardMetricDto | undefined,
  fallback: string | number = 'N/A',
): MetricCardView {
  const hasChange =
    metric?.change_percent !== null && metric?.change_percent !== undefined;

  return {
    value: metricDisplayValue(metric, fallback),
    change: hasChange ? (metric?.change_percent ?? null) : null,
    direction: metric?.change_direction ?? null,
    available: metric?.available ?? false,
    hasChange,
  };
}

export function trendTypeFromDirection(
  direction: 'up' | 'down' | 'flat' | null,
  change: number | null = 0,
): 'positive' | 'negative' | 'neutral' {
  if (direction === 'up') {
    return 'positive';
  }
  if (direction === 'down') {
    return 'negative';
  }
  if (direction === 'flat') {
    return 'neutral';
  }
  if (change != null && change > 0) {
    return 'positive';
  }
  if (change != null && change < 0) {
    return 'negative';
  }
  return 'neutral';
}

export function mapOverviewBookings(
  data: DashboardOverviewData | null,
): OverviewBookingsView {
  const stats = data?.statistics ?? [];
  const totalBookings = findMetric(stats, 'total_bookings');
  const totalRevenue = findMetric(stats, 'total_revenue');
  const totalSpend = findMetric(stats, 'total_spend', 'total_spends');

  return {
    totalBookings: toMetricCard(totalBookings, 0),
    totalRevenue: toMetricCard(totalRevenue),
    totalSpends: toMetricCard(totalSpend),
  };
}

export function mapOverviewAdoption(
  data: DashboardOverviewData | null,
): OverviewAdoptionView {
  const adoption = data?.adoption;
  const travelers = adoption?.booked_by_travelers_percent;
  const viaApp = adoption?.booking_via_app_available
    ? adoption.booking_via_app_percent
    : null;

  return {
    bookedByTravelers:
      travelers == null ? 'N/A' : `${travelers}%`,
    bookingViaApp: viaApp == null ? 'N/A' : `${viaApp}%`,
    totalActiveUsers: adoption?.total_active_users ?? 'N/A',
  };
}

export function mapOverviewMetrics(
  data: DashboardOverviewData | null,
): OverviewMetricsView {
  const stats = data?.statistics ?? [];

  return {
    totalSavings: toMetricCard(findMetric(stats, 'total_savings')),
    totalTransaction: toMetricCard(
      findMetric(stats, 'total_transaction', 'total_transactions'),
    ),
    pendingApproval: toMetricCard(
      findMetric(stats, 'total_pending_approval', 'pending_approval'),
    ),
    avgAdvanceBooking: toMetricCard(
      findMetric(stats, 'avg_advance_booking', 'all_avg_advance_booking'),
    ),
    tripDecline: toMetricCard(findMetric(stats, 'trip_decline')),
    cancelled: toMetricCard(
      findMetric(stats, 'total_cancelled_approval', 'cancelled'),
    ),
    policyCompliance: toMetricCard(findMetric(stats, 'policy_compliance')),
    totalOutOfPolicy: toMetricCard(
      findMetric(stats, 'total_out_of_policy', 'out_of_policy'),
    ),
    totalCarbonEmission: toMetricCard(
      findMetric(stats, 'total_carbon_emission'),
    ),
    avgApprovalTime: toMetricCard(findMetric(stats, 'avg_approval_time'), '—'),
  };
}

export function mapServiceBookings(
  data: DashboardServiceData | null,
): ServiceBookingsView {
  const summary = data?.summary ?? [];

  return {
    totalBookings: toMetricCard(
      findMetric(summary, 'total_bookings', 'total_applied', 'total_applications'),
      0,
    ),
    totalSpends: toMetricCard(
      findMetric(summary, 'total_spends', 'total_spend'),
    ),
    avgRatePerBooking: toMetricCard(
      findMetric(summary, 'average_rate_per_booking', 'avg_rate_per_booking'),
      '—',
    ),
    avgAdvanceBookingShort: toMetricCard(
      findMetric(summary, 'avg_advance_short_haul', 'avg_advance_booking_short'),
      '—',
    ),
    avgAdvanceBookingLong: toMetricCard(
      findMetric(summary, 'avg_advance_long_haul', 'avg_advance_booking_long'),
      '—',
    ),
    totalOutOfPolicy: toMetricCard(
      findMetric(summary, 'out_of_policy', 'total_out_of_policy'),
      0,
    ),
  };
}

export function resolveServiceTopChartSource(
  top: DashboardServiceData['top'] | null,
): DashboardServiceTopItemDto[] {
  if (!top) {
    return [];
  }
  if (top.top_airlines?.length) return top.top_airlines;
  if (top.top_hotels?.length) return top.top_hotels;
  if (top.top_cab_types?.length) return top.top_cab_types;
  if (top.top_trains?.length) return top.top_trains;
  if (top.top_cruise_lines?.length) return top.top_cruise_lines;
  if (top.top_packages?.length) return top.top_packages;
  if (top.top_visa_plans?.length) return top.top_visa_plans;
  if (top.top_providers?.length) return top.top_providers;
  if (top.top_insurance_providers?.length) return top.top_insurance_providers;
  if (top.top_plans?.length) return top.top_plans;
  if (top.top_countries?.length) return top.top_countries;
  if (top.top_locations?.length) return top.top_locations;
  if (top.top_activities?.length) return top.top_activities;
  if (top.top_destinations?.length) return top.top_destinations;
  if (top.top_cities?.length) return top.top_cities;
  return [];
}

export function mapServiceTopChartItems(
  top: DashboardServiceData['top'] | null,
): ServiceTopChartItem[] {
  return resolveServiceTopChartSource(top).map((item) => ({
    name:
      item.airline_name ||
      item.hotel_name ||
      item.cab_type ||
      item.train_name ||
      item.cruise_line ||
      item.package_name ||
      item.activity_name ||
      item.provider_name ||
      item.plan_name ||
      item.country_name ||
      item.location_name ||
      item.destination_name ||
      item.city_name ||
      item.type_name ||
      item.name ||
      '-',
    value: item.percentage ?? item.bookings_count ?? 0,
    amount: item.total_spend ?? 0,
  }));
}

export function formatSpendLabel(value: number | undefined): string {
  if (value == null) {
    return '—';
  }
  return `SAR ${value.toLocaleString()}`;
}

export function mapServiceTableRows(
  top: DashboardServiceData['top'] | null,
  mode: 'routes' | 'cities' | 'countries' | 'coverage',
): ServiceTableRow[] {
  if (mode === 'coverage') {
    return (top?.top_types ?? top?.top_coverage ?? []).map((item) => ({
      type: item.type_name || item.excursion_type || item.name || '-',
      bookings: item.bookings_count ?? 0,
      totalSpend: formatSpendLabel(item.total_spend),
    }));
  }

  if (mode === 'countries') {
    return (
      top?.top_countries ??
      top?.top_destinations ??
      top?.top_locations ??
      top?.top_cities ??
      []
    ).map((item) => ({
      country:
        item.country_name ||
        item.destination_name ||
        item.location_name ||
        item.city_name ||
        item.name ||
        '-',
      bookings: item.bookings_count ?? 0,
      totalSpend: formatSpendLabel(item.total_spend),
    }));
  }

  if (mode === 'cities') {
    return (top?.top_destinations ?? top?.top_cities ?? top?.top_countries ?? []).map(
      (item) => ({
        city:
          item.destination_name ||
          item.city_name ||
          item.location_name ||
          item.country_name ||
          item.name ||
          '-',
        bookings: item.bookings_count ?? 0,
        avgPerNight: formatSpendLabel(item.avg_premium ?? item.avg_per_night),
        totalSpend: formatSpendLabel(item.total_spend),
      }),
    );
  }

  return (top?.top_routes ?? []).map((item) => ({
    origin: item.origin ?? '-',
    destination: item.destination ?? '-',
    bookings: item.bookings_count ?? 0,
    totalSpend: formatSpendLabel(item.total_spend),
  }));
}

export function mapOverviewSupport(data: DashboardOverviewData | null) {
  const support = data?.support;
  return {
    conciergeTotalRequest: support?.concierge_total_request ?? 'N/A',
    conciergeResponseTime: support?.concierge_response_time_available
      ? (support.concierge_response_time_hours ?? 'N/A')
      : 'N/A',
    conciergeClosedRequest: support?.concierge_closed_request ?? 'N/A',
    modification: support?.modification ?? 'N/A',
  };
}
