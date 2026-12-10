export interface MapMarker {
  lat: number;
  lng: number;
  type?: 'start' | 'end';
}

/** Single activity option card (Group tour, Private tour, etc.) */
export interface ActivityOption {
  id: string;
  title: string;
  description: string;
  duration: string;
  guideLanguage: string;
  meetingAddress: string;
  bullets: string[];
  price: number;
  currency: string;
  taxLabel: string;
  participants: string;
  bookNowLabel: string;
}

export interface ExcursionActivityData {
  title: string;
  location: string;
  duration: string;
  rating: number;
  reviewCount: number;
  images: string[];
  tags: string[];
  /** Activity variants (Group tour, Private tour, etc.) */
  activityOptions?: ActivityOption[];
  description: string;
  highlights: string[];
  included: string[];
  excluded: string[];
  itinerarySteps: { title: string; detail: string }[];
  /** Center [lat, lng] for itinerary map */
  mapCenter?: [number, number];
  /** Markers for itinerary map (start/end points) */
  mapMarkers?: MapMarker[];
  meetingPoint: string;
  endPoint: string;
  meetingNote?: string;
  additionalInfo: string[];
  supplierName: string;
  supplierLink?: string;
  reviews: {
    rating: number;
    verdict: string;
    count: number;
    items: { user: string; userImg: string; rating: number; date: string; comment: string }[];
  };
  /** Right sidebar booking widget */
  bookingWidget?: {
    fromPrice: number;
    currency: string;
    nonRefundable: boolean;
    defaultDate: string;
    defaultTime: string;
    defaultParticipants: string;
  };
}
