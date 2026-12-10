import type { SelectOption } from 'shared/components/inputs/select-input/select-input.component';
import type { VisaRequirementConfig } from '../interfaces/add-manually.interfaces';

export const VISA_TYPE_OPTIONS: SelectOption[] = [
  { value: 'visitor',  label: 'Visitor Visa' },
  { value: 'business', label: 'Business Visa' },
]

export const UPLOAD_BY_OPTIONS: SelectOption[] = [
  { value: 'traveler', label: 'Traveler' },
  { value: 'agent',    label: 'Agent' },
]

export const VISITOR_VISA_REQUIREMENTS: VisaRequirementConfig[] = [
  { key: 'passport',       labelKey: 'ADD_MANUALLY.VISA_REQ_PASSPORT' },
  { key: 'flightTickets',  labelKey: 'ADD_MANUALLY.VISA_REQ_FLIGHT_TICKETS' },
  { key: 'hotelBooking',   labelKey: 'ADD_MANUALLY.VISA_REQ_HOTEL_BOOKING' },
  { key: 'travelInsurance',labelKey: 'ADD_MANUALLY.VISA_REQ_TRAVEL_INSURANCE' },
  { key: 'bankStatement',  labelKey: 'ADD_MANUALLY.VISA_REQ_BANK_STATEMENT' },
]

export const BUSINESS_VISA_REQUIREMENTS: VisaRequirementConfig[] = [
  { key: 'passport',          labelKey: 'ADD_MANUALLY.VISA_REQ_PASSPORT' },
  { key: 'invitationLetter',  labelKey: 'ADD_MANUALLY.VISA_REQ_INVITATION_LETTER' },
  { key: 'companyCoverLetter',labelKey: 'ADD_MANUALLY.VISA_REQ_COMPANY_COVER_LETTER' },
  { key: 'flightTickets',     labelKey: 'ADD_MANUALLY.VISA_REQ_FLIGHT_TICKETS' },
  { key: 'hotelBooking',      labelKey: 'ADD_MANUALLY.VISA_REQ_HOTEL_BOOKING' },
  { key: 'travelInsurance',   labelKey: 'ADD_MANUALLY.VISA_REQ_TRAVEL_INSURANCE' },
  { key: 'bankStatement',     labelKey: 'ADD_MANUALLY.VISA_REQ_BANK_STATEMENT' },
]
