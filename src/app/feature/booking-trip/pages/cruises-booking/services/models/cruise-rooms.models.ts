export type CruiseRoomCategoryType =
  | 'interior'
  | 'ocean_view'
  | 'balcony'
  | 'suite'
  | (string & {});

export interface CruiseRoomCategoryTab {
  readonly categoryType: CruiseRoomCategoryType;
  readonly label: string;
  readonly startsFrom: number;
  readonly currency: string;
  readonly isTaxIncluded: boolean;
  readonly roomCount: number;
}

export interface CruiseRoomPrice {
  readonly amount: number;
  readonly currency: string;
  readonly isTaxIncluded: boolean;
  readonly label?: string;
}

export interface CruiseRoomItem {
  readonly id: number;
  readonly categoryType: CruiseRoomCategoryType;
  readonly name: string;
  readonly code?: string;
  readonly rating?: number;
  readonly reviewCount?: number;
  readonly maxOccupancy?: number;
  readonly amenities: string[];
  readonly price: CruiseRoomPrice;
  readonly isRecommended?: boolean;
  readonly availableStateroomsCount?: number;
  readonly detailPath?: string;
  readonly stateroomsPath?: string;
}

export interface CruiseItineraryRoomsData {
  readonly itineraryId: number;
  readonly shipId: number;
  readonly selectedCategoryType: CruiseRoomCategoryType;
  readonly categoryTabs: CruiseRoomCategoryTab[];
  readonly recommended: CruiseRoomItem[];
  readonly rooms: CruiseRoomItem[];
}

