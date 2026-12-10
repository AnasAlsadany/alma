import type { TravelEntityPolicy } from '../../../../utils/travel-policy.util';

export interface CruiseStateroomPrice {
  readonly amount: number;
  readonly currency: string;
  readonly isTaxIncluded: boolean;
  readonly label?: string;
}

export interface CruiseRoomProductSummary {
  readonly id: number;
  readonly name: string;
  readonly categoryType: string;
  readonly price?: CruiseStateroomPrice;
  readonly detailPath?: string;
  readonly policy?: TravelEntityPolicy | null;
  readonly is_in_policy?: boolean;
}

export interface CruiseStateroomLegendItem {
  readonly code: string;
  readonly label: string;
  readonly color: string;
}

export interface CruiseStateroomDeck {
  readonly id: number;
  readonly deckNumber: number;
  readonly deckName: string;
  readonly label: string;
  readonly layoutImageUrl?: string;
  readonly displayOrder?: number;
  readonly availableStateroomsCount?: number;
  readonly hasAvailableStaterooms?: boolean;
}

export interface CruiseStateroomGridCell {
  readonly id: number;
  readonly stateroomNumber: string;
  readonly position: string;
  readonly deckId: number;
  readonly deckNumber: number;
  readonly legendCode: string;
  readonly color?: string;
  readonly status: string;
  readonly isSelectable: boolean;
  readonly isAvailable: boolean;
  readonly pricePerPerson?: number;
}

export interface CruiseStateroomDeckLayout {
  readonly deckId: number;
  readonly deckNumber: number;
  readonly deckName: string;
  readonly label: string;
  readonly cells: CruiseStateroomGridCell[];
}

export interface CruiseRoomCategoryDetails {
  readonly id: number;
  readonly categoryType: string;
  readonly name: string;
  readonly description?: string;
  readonly features?: string[];
  readonly rating?: number;
  readonly reviewCount?: number;
  readonly basePricePerPerson?: number;
}

export interface CruiseStateroomsData {
  readonly roomProduct: CruiseRoomProductSummary;
  readonly selectedDeckId: number;
  readonly legend: CruiseStateroomLegendItem[];
  readonly decks: CruiseStateroomDeck[];
  readonly deckLayout: CruiseStateroomDeckLayout | null;
  readonly category?: CruiseRoomCategoryDetails;
  readonly staterooms: CruiseStateroomGridCell[];
}
