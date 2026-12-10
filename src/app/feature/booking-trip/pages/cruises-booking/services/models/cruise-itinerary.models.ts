export interface CruiseItineraryContentSection {
  readonly heading: string;
  readonly items: string[];
}

export interface CruiseItineraryDayGallery {
  readonly featuredImage?: string;
  readonly images: string[];
}

export interface CruiseItineraryDayDetail {
  readonly dateLabel?: string;
  readonly heading: string;
  readonly statusLine?: string;
  readonly type?: string;
  readonly heroImage?: string;
  readonly descriptionParagraphs: string[];
  readonly tip?: string | null;
  readonly contentSections: CruiseItineraryContentSection[];
  readonly gallery: CruiseItineraryDayGallery;
}

export interface CruiseItineraryScheduleDay {
  readonly key: string;
  readonly day: number | string;
  readonly date?: string;
  readonly location: string;
  readonly time?: string;
  readonly status?: string;
  readonly detail?: CruiseItineraryDayDetail;
}

export interface CruiseItineraryShipFact {
  readonly label: string;
  readonly value: string;
}

export interface CruiseItineraryStateroom {
  readonly id?: number;
  readonly type: string;
  readonly categoryType?: string;
  readonly price: number;
  readonly currency: string;
  readonly image: string;
  readonly features: string[];
  readonly taxIncluded?: boolean;
}

export interface CruiseItineraryHighlightCard {
  readonly title: string;
  readonly description: string;
  readonly imageUrl: string;
}

export interface CruiseItineraryPortLocation {
  readonly name?: string;
  readonly code?: string;
  readonly city?: string;
  readonly country?: string;
  readonly latitude?: number;
  readonly longitude?: number;
}

export interface GetCruiseItineraryParams {
  readonly itinerary_id: number | string;
  readonly traveler_id?: number;
}

export interface CruiseItineraryMapMarker {
  readonly latitude: number;
  readonly longitude: number;
  readonly label?: string;
  readonly type?: string;
}

export interface CruiseItineraryMapDay {
  readonly day: number;
  readonly label: string;
  readonly location: string;
  readonly date: string;
  readonly time: string;
  readonly status: 'depart' | 'arrive' | null;
  readonly type: 'depart' | 'port' | 'sea' | 'arrive';
}

export interface CruiseItineraryMapData {
  readonly itineraryId: number;
  readonly title: string;
  readonly shipName: string;
  readonly roundTripLocation: string;
  readonly visitingPorts: string[];
  readonly days: CruiseItineraryMapDay[];
  readonly center: [number, number];
  readonly markers: CruiseItineraryMapMarker[];
  readonly route: [number, number][];
}

export interface CruiseItineraryDetails {
  readonly id: number;
  readonly name: string;
  readonly shipName: string;
  readonly tripType: string;
  readonly nights: number;
  readonly days?: number;
  readonly price: number;
  readonly currency: string;
  readonly rating: number;
  readonly reviewCount: number;
  readonly image: string;
  readonly images: string[];
  readonly visitingPorts: string[];
  readonly departureLocation?: string;
  readonly departurePort?: CruiseItineraryPortLocation;
  readonly departureDate?: string;
  readonly departureTime?: string;
  readonly arrivalDate?: string;
  readonly arrivalTime?: string;
  readonly arrivalPort?: CruiseItineraryPortLocation;
  readonly description?: string;
  readonly isRefundable?: boolean;
  readonly isRecommended?: boolean;
  readonly cancellationPolicy?: string;
  readonly overviewTitle?: string;
  readonly defaultDayKey?: string;
  readonly schedule: CruiseItineraryScheduleDay[];
  readonly shipHighlights: string[];
  readonly highlightCards: CruiseItineraryHighlightCard[];
  readonly highlightCardsSubtitle?: string;
  readonly shipFacts: CruiseItineraryShipFact[];
  readonly staterooms: CruiseItineraryStateroom[];
  readonly galleryImages: string[];
}
