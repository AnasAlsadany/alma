/** Single dining package (e.g. Dinner-cruise Excellence) */
export interface DiningPackage {
  id: string;
  title: string;
  /** Full text for backward compatibility; if set, highlight/rest are ignored */
  freeCancellationText?: string;
  /** Part shown as blue underlined link (e.g. "Free Cancellation") */
  freeCancellationHighlight?: string;
  /** Rest of text in black (e.g. " before 7:30 PM on Aug 9 (local time)") */
  freeCancellationRest?: string;
  bullets: string[];
  price: number;
  currency: string;
  taxLabel: string;
  participants: string;
  bookNowLabel: string;
}

export interface MenuItem {
  name: string;
  price: string;
}

export interface MenuCategory {
  title: string;
  items: MenuItem[];
}

export interface AdditionalInfoItem {
  label: string;
  value: string;
  /** When true, value is rendered as a red underlined link (e.g. Website) */
  isLink?: boolean;
}

export interface ExcursionDiningData {
  title: string;
  address: string;
  rating: number;
  reviewCount: number;
  images: string[];
  /** Dining packages (Dinner-cruise Excellence, etc.) */
  diningPackages: DiningPackage[];
  overview: {
    tags: string[];
    headline: string;
    description: string;
  };
  menuCategories: MenuCategory[];
  additionalInfo: AdditionalInfoItem[];
  reviews: {
    rating: number;
    verdict: string;
    count: number;
    items: { user: string; userImg: string; rating: number; date: string; comment: string }[];
  };
  bookingWidget?: {
    fromPrice: number;
    currency: string;
    nonRefundable: boolean;
    defaultDate: string;
    defaultTime: string;
    defaultParticipants: string;
    bookedCountToday?: number;
  };
  locationAddress: string;
  mapCenter?: [number, number];
  diningAreas: string[];
}
