export interface TravelInsurancePlan {
  id: string;
  providerName: string;
  providerLogo: string;
  planName: string;
  totalPrice: number;
  currency: string;
  medicalExpenses: number;
  lossOfPassport: number;
  baggageLoss: number;
}

export const TRAVEL_INSURANCE_PLANS_MOCK: TravelInsurancePlan[] = [
  {
    id: '1',
    providerName: 'Arabia Insurance',
    providerLogo: 'assets/FakeImage/insturance.svg',
    planName: 'International Essential Plan',
    totalPrice: 300,
    currency: 'SAR',
    medicalExpenses: 1500,
    lossOfPassport: 100,
    baggageLoss: 250,
  },
  {
    id: '2',
    providerName: 'Saudi Enaya Insurance',
    providerLogo: 'assets/FakeImage/insturance.svg',
    planName: 'International Elite Plan',
    totalPrice: 600,
    currency: 'SAR',
    medicalExpenses: 2500,
    lossOfPassport: 300,
    baggageLoss: 350,
  },
  {
    id: '3',
    providerName: 'Bahri Insurance',
    providerLogo: 'assets/FakeImage/insturance.svg',
    planName: 'International Elite Plan',
    totalPrice: 600,
    currency: 'SAR',
    medicalExpenses: 2500,
    lossOfPassport: 300,
    baggageLoss: 350,
  },
  {
    id: '4',
    providerName: 'Bahri Insurance',
    providerLogo: 'assets/FakeImage/insturance.svg',
    planName: 'International Elite Plan',
    totalPrice: 600,
    currency: 'SAR',
    medicalExpenses: 2500,
    lossOfPassport: 300,
    baggageLoss: 350,
  },
  {
    id: '5',
    providerName: 'Arabia Insurance',
    providerLogo: 'assets/FakeImage/insturance.svg',
    planName: 'International Essential Plan',
    totalPrice: 300,
    currency: 'SAR',
    medicalExpenses: 1500,
    lossOfPassport: 100,
    baggageLoss: 250,
  },
  {
    id: '6',
    providerName: 'Saudi Enaya Insurance',
    providerLogo: 'assets/FakeImage/insturance.svg',
    planName: 'International Elite Plan',
    totalPrice: 600,
    currency: 'SAR',
    medicalExpenses: 2500,
    lossOfPassport: 300,
    baggageLoss: 350,
  },
];

export interface PlanBenefit {
  id: string;
  title: string;
  amount: string;
  description: string;
}

export interface TravelInsurancePlanDetails extends TravelInsurancePlan {
  planBenefits: PlanBenefit[];
  blockedCountries: string[];
  fareSummary: {
    baseFare: number;
    adultsCount: number;
    taxesAndFees: number;
    platformFees: number;
    totalFare: number;
    currency: string;
  };
}

const PLAN_BENEFITS_ESSENTIAL: PlanBenefit[] = [
  { id: '1', title: 'Medical Expenses', amount: 'Up to SAR 1500', description: 'Provides benefits for losses due to covered medical and dental emergencies that occur during your trip. There is a SAR 550 maximum for all covered dental expenses.' },
  { id: '2', title: 'Trip Cancellation', amount: 'Up to SAR 1500', description: 'Reimburses your prepaid, non-refundable expenses if you must cancel your trip due to a covered reason. Benefit is per insured traveler.' },
  { id: '3', title: 'Baggage Loss', amount: 'Up to SAR 250', description: 'Covers loss or damage to your baggage during the trip.' },
  { id: '4', title: 'Trip Change Protector', amount: 'Up to SAR 150', description: 'Covers additional costs if you need to change your trip for a covered reason.' },
  { id: '5', title: 'Emergency Medical Transportation', amount: 'Up to SAR 500', description: 'Covers emergency medical evacuation when medically necessary.' },
  { id: '6', title: 'Baggage Delay', amount: 'Up to SAR 250', description: 'Covers essential items if your baggage is delayed.' },
  { id: '7', title: 'Travel Delay', amount: 'Up to SAR 200', description: 'Covers additional expenses due to covered travel delays.' },
  { id: '8', title: '24-Hr Hotline Assistance', amount: 'Included', description: '24-hour assistance hotline for emergencies.' },
  { id: '9', title: 'Concierge', amount: 'Included', description: 'Concierge services included.' },
  { id: '10', title: 'Cancel Anytime', amount: 'Up to SAR 250', description: 'Flexibility to cancel with partial coverage.' },
];

const PLAN_BENEFITS_ELITE: PlanBenefit[] = [
  { id: '1', title: 'Medical Expenses', amount: 'Up to SAR 2500', description: 'Provides benefits for losses due to covered medical and dental emergencies that occur during your trip.' },
  { id: '2', title: 'Trip Cancellation', amount: 'Up to SAR 2500', description: 'Reimburses your prepaid, non-refundable expenses if you must cancel your trip due to a covered reason.' },
  { id: '3', title: 'Baggage Loss', amount: 'Up to SAR 350', description: 'Covers loss or damage to your baggage during the trip.' },
  { id: '4', title: 'Trip Change Protector', amount: 'Up to SAR 200', description: 'Covers additional costs if you need to change your trip.' },
  { id: '5', title: 'Emergency Medical Transportation', amount: 'Up to SAR 750', description: 'Covers emergency medical evacuation when medically necessary.' },
  { id: '6', title: 'Baggage Delay', amount: 'Up to SAR 350', description: 'Covers essential items if your baggage is delayed.' },
  { id: '7', title: 'Travel Delay', amount: 'Up to SAR 300', description: 'Covers additional expenses due to covered travel delays.' },
  { id: '8', title: '24-Hr Hotline Assistance', amount: 'Included', description: '24-hour assistance hotline for emergencies.' },
  { id: '9', title: 'Concierge', amount: 'Included', description: 'Concierge services included.' },
  { id: '10', title: 'Cancel Anytime', amount: 'Up to SAR 350', description: 'Flexibility to cancel with partial coverage.' },
];

const BLOCKED_COUNTRIES_DEFAULT = ['Italy', 'Singapore', 'Germany', 'Morocco'];

function withDetails(plan: TravelInsurancePlan, fareTotal: number): TravelInsurancePlanDetails {
  const isEssential = plan.planName.toLowerCase().includes('essential');
  return {
    ...plan,
    planBenefits: isEssential ? PLAN_BENEFITS_ESSENTIAL : PLAN_BENEFITS_ELITE,
    blockedCountries: [...BLOCKED_COUNTRIES_DEFAULT],
    fareSummary: {
      baseFare: plan.totalPrice,
      adultsCount: 1,
      taxesAndFees: 20,
      platformFees: 5,
      totalFare: fareTotal,
      currency: plan.currency,
    },
  };
}

export function getTravelInsurancePlanById(id: string): TravelInsurancePlan | null {
  return TRAVEL_INSURANCE_PLANS_MOCK.find((p) => p.id === id) ?? null;
}

export function getTravelInsurancePlanDetailsById(id: string): TravelInsurancePlanDetails | null {
  const plan = getTravelInsurancePlanById(id);
  if (!plan) return null;
  const totalFare = plan.totalPrice + 20 + 5;
  return withDetails(plan, totalFare);
}
