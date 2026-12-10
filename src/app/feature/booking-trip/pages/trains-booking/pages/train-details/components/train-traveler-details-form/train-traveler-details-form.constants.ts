export type TrainTravelerDocumentType = 'passport' | 'iqama';

export const TRAIN_TRAVELER_TITLE_VALUES = ['mr', 'mrs', 'ms', 'dr'] as const;
export type TrainTravelerTitle = (typeof TRAIN_TRAVELER_TITLE_VALUES)[number];

export const TRAIN_TRAVELER_COUNTRY_CODES = ['SA', 'AE', 'US', 'GB'] as const;
export type TrainTravelerCountryCode = (typeof TRAIN_TRAVELER_COUNTRY_CODES)[number];

export const TRAIN_TRAVELER_NATIONALITY_CODES = ['SAUDI', 'EMIRATI', 'AMERICAN', 'BRITISH'] as const;
export type TrainTravelerNationalityCode = (typeof TRAIN_TRAVELER_NATIONALITY_CODES)[number];

export interface TrainTravelerFormDefaults {
  documentType: TrainTravelerDocumentType;
  title: TrainTravelerTitle;
  firstName: string;
  middleName: string;
  lastName: string;
  dateOfBirth: string;
  nationality: TrainTravelerNationalityCode;
  countryOfResidence: TrainTravelerCountryCode;
  mobileNumber: string;
  email: string;
}

export const TRAIN_TRAVELER_FORM_DEFAULTS: TrainTravelerFormDefaults = {
  documentType: 'passport',
  title: 'mr',
  firstName: 'Ahmed',
  middleName: 'Abdullah',
  lastName: 'Raisi',
  dateOfBirth: '1990-01-01',
  nationality: 'SAUDI',
  countryOfResidence: 'SA',
  mobileNumber: '0501234567',
  email: 'ahmed.raisi@example.com'
};
