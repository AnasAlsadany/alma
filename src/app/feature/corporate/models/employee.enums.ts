
export const EmployeeApproverTripType = {
  OneWay: 'one_way',
  Return: 'return',
} as const;

export type EmployeeApproverTripTypeValue =
  (typeof EmployeeApproverTripType)[keyof typeof EmployeeApproverTripType];


export const EmployeeApproverFor = {
  AllBookings: 'all_bookings',
  SingleBooking: 'single_booking',
  AdminPolicy: 'admin_policy',
} as const;

export type EmployeeApproverForValue =
  (typeof EmployeeApproverFor)[keyof typeof EmployeeApproverFor];


export const UserApprovedTravelers = {
  Self: 'self',
  SelfSpouse: 'self_spouse',
  SelfSpouseOneChild: 'self_spouse_one_child',
  SelfSpouseTwoChildren: 'self_spouse_two_children',
} as const;

export type UserApprovedTravelersValue =
  (typeof UserApprovedTravelers)[keyof typeof UserApprovedTravelers];

const LEGACY_APPROVED_TRAVELERS: Record<string, UserApprovedTravelersValue> = {
  self_spouse_1_child: UserApprovedTravelers.SelfSpouseOneChild,
  self_spouse_2_children: UserApprovedTravelers.SelfSpouseTwoChildren,
};

const LEGACY_TRIP_TYPES: Record<string, EmployeeApproverTripTypeValue> = {
  round_trip: EmployeeApproverTripType.Return,
  multi_city: EmployeeApproverTripType.Return,
};

const LEGACY_APPROVER_FOR: Record<string, EmployeeApproverForValue> = {
  specific_routes: EmployeeApproverFor.SingleBooking,
  budget_limit: EmployeeApproverFor.AdminPolicy,
};

export function normalizeApprovedTravelers(
  value: string | null | undefined
): UserApprovedTravelersValue | '' {
  if (!value) {
    return '';
  }

  return LEGACY_APPROVED_TRAVELERS[value] ?? (value as UserApprovedTravelersValue);
}

export function normalizeApproverTripType(
  value: string | null | undefined
): EmployeeApproverTripTypeValue | '' {
  if (!value) {
    return '';
  }

  return LEGACY_TRIP_TYPES[value] ?? (value as EmployeeApproverTripTypeValue);
}

export function normalizeApproverFor(
  value: string | null | undefined
): EmployeeApproverForValue {
  if (!value) {
    return EmployeeApproverFor.AllBookings;
  }

  return LEGACY_APPROVER_FOR[value] ?? (value as EmployeeApproverForValue);
}

export function getApproverForLabelKey(value: string | null | undefined): string {
  switch (normalizeApproverFor(value)) {
    case EmployeeApproverFor.SingleBooking:
      return 'MENU.CORPORATE.APPROVAL_FOR_SINGLE_BOOKING';
    case EmployeeApproverFor.AdminPolicy:
      return 'MENU.CORPORATE.APPROVAL_FOR_ADMIN_POLICY';
    default:
      return 'MENU.CORPORATE.APPROVAL_FOR_ALL_BOOKINGS';
  }
}

export function getApproverTripTypeLabelKey(value: string | null | undefined): string {
  switch (normalizeApproverTripType(value)) {
    case EmployeeApproverTripType.OneWay:
      return 'MENU.CORPORATE.TRIP_TYPE_ONE_WAY';
    default:
      return 'MENU.CORPORATE.TRIP_TYPE_RETURN';
  }
}
