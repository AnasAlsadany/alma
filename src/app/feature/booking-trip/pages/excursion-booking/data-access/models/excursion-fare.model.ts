export interface ExcursionMealSelection {
  readonly item_id: number;
  readonly qty: number;
}

/** Body for `POST /api/excursion/fare-preview` on the movie flow. */
export interface ExcursionMovieFarePreviewRequest {
  readonly activity_id: number;
  readonly movie_showtime_id: number;
  readonly seat_ids: number[];
  readonly meals: ExcursionMealSelection[];
  readonly has_insurance: boolean;
  readonly gift_voucher_code: string | null;
}

export interface ExcursionMovieFareSeat {
  readonly id: number;
  readonly code: string;
  readonly price: number;
}

export interface ExcursionMovieFareMeal {
  readonly item_id: number;
  readonly qty: number;
  readonly line_total: number;
}

/** Per-seat / per-meal breakdown echoed back by the fare preview. */
export interface ExcursionMovieFareBreakdown {
  readonly showtime_id: number;
  readonly seats: ExcursionMovieFareSeat[];
  readonly meals: ExcursionMovieFareMeal[];
}

export interface ExcursionMovieFarePreview {
  readonly adults: number;
  readonly children: number;
  readonly base_fare: number;
  readonly seats_total: number;
  readonly fnb_total: number;
  readonly taxes_fees: number;
  readonly platform_fee: number;
  readonly insurance_amount: number;
  readonly discount_amount: number;
  readonly discount_percentage: number;
  readonly total_amount: number;
  readonly currency: string;
  readonly movie: ExcursionMovieFareBreakdown | null;
}
