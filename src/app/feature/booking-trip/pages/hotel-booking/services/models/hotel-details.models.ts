export interface HotelLocationDto {
  readonly id: number;
  readonly name: string;
  readonly city: string;
  readonly country: string;
  readonly address: string;
  readonly latitude: string;
  readonly longitude: string;
  readonly distance_to_center: string;
}

export interface HotelProviderDto {
  readonly id: number;
  readonly name: string;
  readonly code: string;
}

export interface InsurancePlanDto {
  readonly plan_name: string;
  readonly provider_name: string;
  readonly description: string;
  readonly coverage_items: string[];
  readonly is_mandatory: boolean;
  readonly calculation_type: string;
  readonly rate: number;
  readonly rate_display: string;
  readonly coverage_limits: {
    readonly medical: number;
    readonly trip_cancellation: number;
    readonly baggage_loss: number;
  };
  readonly terms_and_conditions: string[];
  readonly exclusions: string[];
}

export interface CancellationRuleDto {
  readonly hours_before: number;
  readonly refund_percentage: number;
}

export interface ModificationPolicyDto {
  readonly allows_modifications: boolean;
  readonly modification_fee_percentage: number;
  readonly modification_fee_fixed: number;
  readonly free_modifications_count: number;
  readonly notes: string;
  readonly fee_display: string;
}

export interface CancellationPolicyDto {
  readonly policy_name: string;
  readonly summary: string;
  readonly description: string;
  readonly is_refundable: boolean;
  readonly no_show_penalty: {
    readonly percentage: number;
    readonly notes: string;
  };
  readonly cancellation_rules: CancellationRuleDto[];
  readonly modification_policy: ModificationPolicyDto;
  readonly refund_info: {
    readonly processing_days: number;
    readonly method: string | null;
  };
  readonly special_conditions: string[];
  readonly terms_and_conditions: string[];
}

export interface HotelContactDto {
  readonly phone: string;
  readonly email: string;
  readonly website: string;
}

export interface PriceRangeDto {
  readonly min: number;
  readonly max: number;
  readonly currency: string;
}

export interface RoomsSummaryDto {
  readonly total_rooms: number;
  readonly available_rooms: number;
  readonly room_types: string[];
  readonly price_range: PriceRangeDto;
}

export interface ReviewItemDto {
  readonly id?: number;
  readonly user: string;
  readonly user_name?: string;
  readonly user_img?: string;
  readonly userImg?: string;
  readonly rating: number;
  readonly date: string;
  readonly comment: string;
  readonly created_at?: string;
}

export interface HotelEntityPolicy {
  readonly is_in_policy: boolean;
  readonly requires_approval?: boolean;
  readonly can_book?: boolean;
  readonly policy_applicable?: boolean;
}

export interface HotelDetailsDto {
  readonly id: number;
  readonly name: string;
  readonly code: string;
  readonly hotel_type: string;
  readonly description: string;
  readonly overview: string;
  readonly location: HotelLocationDto;
  readonly provider: HotelProviderDto;
  readonly star_rating: number;
  readonly guest_rating: number;
  readonly total_reviews: number;
  readonly thumbnail: string;
  readonly images: string[];
  readonly amenities: string[];
  readonly food_dining: string[];
  readonly facilities: string[];
  readonly check_in_time: string;
  readonly check_out_time: string;
  readonly is_refundable: boolean;
  readonly is_in_policy?: boolean;
  readonly policy?: HotelEntityPolicy | null;
  readonly out_of_policy_reason?: string | null;
  readonly insurance_plan: InsurancePlanDto;
  readonly cancellation_policy: CancellationPolicyDto;
  readonly important_info: string;
  readonly house_rules: string;
  readonly price_from: number;
  readonly currency: string;
  readonly is_available: boolean;
  readonly is_featured: boolean;
  readonly contact: HotelContactDto;
  readonly rooms_summary: RoomsSummaryDto;
  readonly reviews?: ReviewItemDto[];
  readonly created_at: string;
  readonly updated_at: string;
}

export interface SimilarHotelDto {
  readonly id: number;
  readonly name: string;
  readonly code: string;
  readonly hotel_type: string;
  readonly description: string;
  readonly thumbnail: string;
  readonly star_rating: number;
  readonly guest_rating: number;
  readonly total_reviews: number;
  readonly price_from: number;
  readonly currency: string;
  readonly location: {
    readonly city: string;
    readonly country: string;
  };
  readonly policy?: { is_in_policy?: boolean } | null;
  readonly is_in_policy?: boolean;
}

export interface ReviewStatsDto {
  readonly total_reviews: number;
  readonly average_rating: number;
  readonly rating_breakdown: Record<string, number>;
  readonly category_averages: {
    readonly cleanliness: number;
    readonly location: number;
    readonly service: number;
    readonly comfort: number;
    readonly value_for_money: number;
    readonly facilities: number;
  };
}

export interface HotelDetailsApiResponse {
  readonly success: boolean;
  readonly message: string;
  readonly data: {
    readonly hotel: HotelDetailsDto;
    readonly rooms_summary?: RoomsSummaryDto;
    readonly similar_hotels?: SimilarHotelDto[];
    readonly review_stats?: ReviewStatsDto;
  };
}

export interface HotelDetailsTraveler {
  readonly traveler_type: string;
  readonly traveler_id: number;
}

/** POST body shared by hotel details, rooms list, and single room details. */
export interface HotelDetailsRequestBody {
  readonly check_in_date: string;
  readonly check_out_date: string;
  readonly adults?: number;
  readonly children?: number;
  readonly rooms?: number;
  readonly booking_for?: 'business' | 'personal' | 'lta' | 'guest';
  readonly travelers?: HotelDetailsTraveler[];
  readonly traveler_id?: number;
  readonly location_id?: number;
}

export interface GetHotelDetailsParams extends HotelDetailsRequestBody {
  readonly hotel_id: number;
}

export interface HotelLocation {
  readonly id: number;
  readonly name: string;
  readonly city: string;
  readonly country: string;
  readonly address: string;
  readonly latitude: number;
  readonly longitude: number;
  readonly distanceToCenter: number;
  readonly displayAddress: string;
}

export interface HotelProvider {
  readonly id: number;
  readonly name: string;
  readonly code: string;
}

export interface InsurancePlan {
  readonly planName: string;
  readonly providerName: string;
  readonly description: string;
  readonly coverageItems: string[];
  readonly isMandatory: boolean;
  readonly calculationType: string;
  readonly rate: number;
  readonly rateDisplay: string;
  readonly coverageLimits: {
    readonly medical: number;
    readonly tripCancellation: number;
    readonly baggageLoss: number;
  };
  readonly termsAndConditions: string[];
  readonly exclusions: string[];
}

export interface CancellationRule {
  readonly hoursBefore: number;
  readonly refundPercentage: number;
}

export interface ModificationPolicy {
  readonly allowsModifications: boolean;
  readonly modificationFeePercentage: number;
  readonly modificationFeeFixed: number;
  readonly freeModificationsCount: number;
  readonly notes: string;
  readonly feeDisplay: string;
}

export interface CancellationPolicy {
  readonly policyName: string;
  readonly summary: string;
  readonly description: string;
  readonly isRefundable: boolean;
  readonly noShowPenalty: {
    readonly percentage: number;
    readonly notes: string;
  };
  readonly cancellationRules: CancellationRule[];
  readonly modificationPolicy: ModificationPolicy;
  readonly refundInfo: {
    readonly processingDays: number;
    readonly method: string | null;
  };
  readonly specialConditions: string[];
  readonly termsAndConditions: string[];
}

export interface HotelContact {
  readonly phone: string;
  readonly email: string;
  readonly website: string;
}

export interface PriceRange {
  readonly min: number;
  readonly max: number;
  readonly currency: string;
}

export interface RoomsSummary {
  readonly totalRooms: number;
  readonly availableRooms: number;
  readonly roomTypes: string[];
  readonly priceRange: PriceRange;
}

export interface ReviewItem {
  readonly user: string;
  readonly userImg: string;
  readonly rating: number;
  readonly date: string;
  readonly comment: string;
}

export interface HotelDetails {
  readonly id: number;
  readonly name: string;
  readonly code: string;
  readonly hotelType: string;
  readonly description: string;
  readonly overview: string;
  readonly location: HotelLocation;
  readonly provider: HotelProvider;
  readonly starRating: number;
  readonly guestRating: number;
  readonly totalReviews: number;
  readonly thumbnail: string;
  readonly images: string[];
  readonly amenities: string[];
  readonly foodDining: string[];
  readonly facilities: string[];
  readonly checkInTime: string;
  readonly checkOutTime: string;
  readonly isRefundable: boolean;
  readonly isInPolicy: boolean | null;
  readonly policy?: HotelEntityPolicy | null;
  readonly outOfPolicyReason: string | null;
  readonly insurancePlan: InsurancePlan;
  readonly cancellationPolicy: CancellationPolicy;
  readonly importantInfo: string;
  readonly houseRules: string;
  readonly priceFrom: number;
  readonly currency: string;
  readonly isAvailable: boolean;
  readonly isFeatured: boolean;
  readonly contact: HotelContact;
  readonly roomsSummary: RoomsSummary;
  readonly reviews?: ReviewItem[];
}

export interface OverviewStat {
  readonly label: string;
  readonly subLabel?: string;
  readonly icon: string;
  readonly isRating?: boolean;
  readonly isImage?: boolean;
}

export interface HotelAmenities {
  readonly popular: string[];
  readonly basic: string[];
  readonly general: string[];
  readonly transfer: string[];
  readonly food: string[];
}

export interface SimilarHotel {
  readonly id: number;
  readonly name: string;
  readonly location: string;
  readonly image: string;
  readonly rating: number;
  readonly userRating: number;
  readonly price: number;
  readonly currency: string;
  readonly isInPolicy?: boolean;
}

export interface ReviewStats {
  readonly totalReviews: number;
  readonly averageRating: number;
  readonly ratingBreakdown: Record<string, number>;
  readonly categoryAverages: {
    readonly cleanliness: number;
    readonly location: number;
    readonly service: number;
    readonly comfort: number;
    readonly valueForMoney: number;
    readonly facilities: number;
  };
}

export interface HotelReviewsData {
  readonly rating: number;
  readonly starRating: number;
  readonly count: number;
  readonly verdict: string;
  readonly items: ReviewItem[];
}

export interface LocationMapData {
  readonly latitude: number;
  readonly longitude: number;
  readonly address: string;
  readonly distanceToCenter: number;
  readonly price: number;
  readonly currency: string;
}

export type HotelDetailsStatus = 'idle' | 'loading' | 'success' | 'error';

export interface HotelDetailsState {
  readonly hotel: HotelDetails | null;
  readonly loading: boolean;
  readonly error: string | null;
  readonly status: HotelDetailsStatus;
}

export interface HotelDetailsError {
  readonly message: string;
  readonly statusCode?: number;
}

export interface GetHotelRoomsParams extends HotelDetailsRequestBody {
  readonly hotel_id: number;
  readonly is_available?: number;
  readonly sort_by?: string;
  readonly per_page?: number;
  readonly page?: number;
}

export interface HotelRoomListPackageDto {
  readonly name: string;
  readonly includes: string[];
  readonly total_per_night: number;
  readonly currency: string;
  readonly package_type: string;
  readonly policy?: { is_in_policy?: boolean } | null;
  readonly is_in_policy?: boolean;
}

export interface HotelRoomDto {
  readonly id: number;
  readonly name: string;
  readonly main_image: string;
  readonly images: string[];
  readonly packages: HotelRoomListPackageDto[];
  readonly amenities: string[];
  readonly description: string;
  readonly bed_type: string;
  readonly room_size: number;
  readonly max_adults: number;
  readonly max_children: number;
  readonly is_refundable: boolean;
  readonly cancellation_policy: CancellationPolicy;
  readonly policy?: { is_in_policy?: boolean } | null;
  readonly is_in_policy?: boolean;
}

export interface HotelRoomsApiResponse {
  readonly data: HotelRoomDto[];
}

export interface RoomOption {
  readonly name: string;
  readonly refundable: boolean;
  readonly inclusions: string[];
  readonly price: number;
  readonly currency: string;
  readonly taxIncluded: boolean;
  readonly packageType: string;
  readonly isInPolicy?: boolean;
}

export interface HotelRoom {
  readonly id: number;
  readonly name: string;
  readonly image: string;
  readonly features: string[];
  readonly options: RoomOption[];
  readonly description: string;
  readonly bedType: string;
  readonly roomSize: string;
  readonly maxAdults: number;
  readonly maxChildren: number;
  readonly isRefundable: boolean;
  readonly cancellationPolicy: CancellationPolicy;
  readonly isInPolicy?: boolean;
}

// ==================== Room Details Models ====================

export interface RoomBathroomDto {
  readonly type: string;
  readonly amenities: string[];
}

export interface RoomAmenitiesCategorizedDto {
  readonly basic_facilities: string[];
  readonly general_services: string[];
  readonly food_and_drinks: string[];
}

export interface RoomPackageFeesDto {
  readonly taxes_and_fees: number;
  readonly platform_fee: number;
  readonly insurance: number;
  readonly total_fees: number;
}

export interface RoomPackageDto {
  readonly package_type: string;
  readonly name: string;
  readonly description: string;
  readonly base_price_per_night: number;
  readonly includes: string[];
  readonly currency: string;
  readonly fees: RoomPackageFeesDto;
  readonly total_per_night: number;
  readonly pricing_note: string;
  readonly policy?: HotelEntityPolicy | null;
}

export interface RoomPackageWithPricingDto extends RoomPackageDto {
  readonly total_pricing?: {
    readonly nights: number;
    readonly quantity: number;
    readonly total_base_price: number;
    readonly total_fees: number;
    readonly grand_total: number;
    readonly currency: string;
  };
}

export interface RoomHotelDto {
  readonly id: number;
  readonly name: string;
  readonly star_rating: number;
}

export interface RoomDetailsDto {
  readonly id: number;
  readonly hotel_id: number;
  readonly name: string;
  readonly room_type: string;
  readonly description: string;
  readonly bed_type: string;
  readonly max_adults: number;
  readonly max_children: number;
  readonly max_occupancy: number;
  readonly room_size: string;
  readonly room_view: string;
  readonly bathroom: RoomBathroomDto;
  readonly images: string[];
  readonly main_image: string;
  readonly amenities: string[];
  readonly amenities_categorized: RoomAmenitiesCategorizedDto;
  readonly transfer_services: string[];
  readonly packages: RoomPackageDto[];
  readonly lowest_price: number;
  readonly currency: string;
  readonly is_refundable: boolean;
  readonly is_in_policy?: boolean;
  readonly policy?: HotelEntityPolicy | null;
  readonly out_of_policy_reason?: string | null;
  readonly cancellation_policy: string;
  readonly total_rooms: number;
  readonly is_available: boolean;
  readonly is_recommended: boolean;
  readonly hotel: RoomHotelDto;
}

export interface RoomDetailsPricingDto {
  readonly packages: RoomPackageWithPricingDto[];
  readonly lowest_price: string;
  readonly nights: number;
  readonly quantity: number;
  readonly currency: string;
}

export interface CostCenterDto {
  readonly id: number;
  readonly code: string;
  readonly name: string;
  readonly budget?: string;
  readonly amount?: string;
}

export interface InvoiceProfileDto {
  readonly id: number;
  readonly display_name: string;
  readonly billing_entity_name: string;
  readonly billing_entity_code?: string;
  readonly billing_address?: string;
  readonly currency?: string;
  readonly commercial_registry_number?: string;
  readonly vat_number?: string;
  readonly tax_description?: string;
  readonly address_summary?: string;
  readonly logo_url?: string;
  readonly contact_work_email?: string;
}

export interface BillingEntityDto {
  readonly cost_center?: CostCenterDto;
  readonly invoice_profile?: InvoiceProfileDto;
}

export interface RoomDetailsApiResponse {
  readonly success: boolean;
  readonly message: string;
  readonly data: {
    readonly room: RoomDetailsDto;
    readonly pricing: RoomDetailsPricingDto;
    readonly billing_entity?: BillingEntityDto;
  };
}

export interface GetRoomDetailsParams extends HotelDetailsRequestBody {
  readonly hotel_id: number;
  readonly room_id: number;
}

// Transformed models for component usage
export interface RoomDetails {
  readonly id: number;
  readonly hotelId: number;
  readonly name: string;
  readonly roomType: string;
  readonly description: string;
  readonly bedType: string;
  readonly maxAdults: number;
  readonly maxChildren: number;
  readonly maxOccupancy: number;
  readonly roomSize: string;
  readonly roomView: string;
  readonly bathroom: {
    readonly type: string;
    readonly amenities: string[];
  };
  readonly images: string[];
  readonly mainImage: string;
  readonly amenities: string[];
  readonly amenitiesCategorized: {
    readonly basicFacilities: string[];
    readonly generalServices: string[];
    readonly foodAndDrinks: string[];
  };
  readonly transferServices: string[];
  readonly packages: RoomPackage[];
  readonly lowestPrice: number;
  readonly currency: string;
  readonly isRefundable: boolean;
  readonly isInPolicy: boolean | null;
  readonly policy?: HotelEntityPolicy | null;
  readonly outOfPolicyReason: string | null;
  readonly cancellationPolicy: string;
  readonly totalRooms: number;
  readonly isAvailable: boolean;
  readonly isRecommended: boolean;
  readonly hotel: {
    readonly id: number;
    readonly name: string;
    readonly starRating: number;
  };
}

export interface RoomPackage {
  readonly packageType: string;
  readonly name: string;
  readonly description: string;
  readonly basePricePerNight: number;
  readonly includes: string[];
  readonly currency: string;
  readonly fees: {
    readonly taxesAndFees: number;
    readonly platformFee: number;
    readonly insurance: number;
    readonly totalFees: number;
  };
  readonly totalPerNight: number;
  readonly pricingNote: string;
  readonly isInPolicy?: boolean | null;
  readonly policy?: HotelEntityPolicy | null;
  readonly totalPricing?: {
    readonly nights: number;
    readonly quantity: number;
    readonly totalBasePrice: number;
    readonly totalFees: number;
    readonly grandTotal: number;
    readonly currency: string;
  };
}

export interface RoomDetailsPricing {
  readonly packages: RoomPackage[];
  readonly lowestPrice: number;
  readonly nights: number;
  readonly quantity: number;
  readonly currency: string;
}

export interface CostCenter {
  readonly id: number;
  readonly code: string;
  readonly name: string;
  readonly budget?: string;
  readonly amount?: string;
}

export interface InvoiceProfile {
  readonly id: number;
  readonly displayName: string;
  readonly billingEntityName: string;
  readonly billingEntityCode?: string;
  readonly billingAddress?: string;
  readonly currency?: string;
  readonly commercialRegistryNumber?: string;
  readonly vatNumber?: string;
  readonly taxDescription?: string;
  readonly addressSummary?: string;
  readonly logoUrl?: string;
  readonly contactWorkEmail?: string;
}

export interface BillingEntityDetails {
  readonly costCenter?: CostCenter;
  readonly invoiceProfile?: InvoiceProfile;
}

export interface RoomDetailsFullResponse {
  readonly room: RoomDetails;
  readonly pricing: RoomDetailsPricing;
  readonly billingEntity?: BillingEntityDetails;
}
