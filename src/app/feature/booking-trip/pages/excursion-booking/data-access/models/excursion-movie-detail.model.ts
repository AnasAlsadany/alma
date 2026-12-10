export interface MovieDetailRow {
  label: string;
  value: string;
}

export interface MovieCastMember {
  name: string;
  role: string;
  imageUrl: string;
}

export interface MovieCrewMember {
  name: string;
  role: string;
  imageUrl: string;
}

export interface ExcursionMovieData {
  title: string;
  tags: string[];
  certification: string;
  releaseDate: string;
  language: string;
  duration: string;
  rating: number;
  reviewCount: number;
  posterUrl: string;
  trailerThumbnailUrl: string;
  trailerTitle: string;
  /** YouTube or any video URL; when set, the trailer area becomes a clickable link */
  trailerUrl?: string;
  about: {
    description: string;
    details: MovieDetailRow[];
  };
  cast: MovieCastMember[];
  crew: MovieCrewMember[];
  reviews: {
    rating: number;
    verdict: string;
    count: number;
    items: { user: string; userImg: string; rating: number; date: string; comment: string }[];
  };
  sidebar?: {
    fromPrice: number;
    currency: string;
    nonRefundable: boolean;
    /** From API `is_in_policy` / `policy.is_in_policy`. */
    isInPolicy: boolean;
    /** API `pricing.refundable_label` when provided. */
    refundableLabel?: string;
    bookButtonLabel: string;
    cancellationPolicyText: string;
  };
}
