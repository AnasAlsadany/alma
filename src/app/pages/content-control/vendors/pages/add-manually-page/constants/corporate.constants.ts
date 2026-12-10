import type { SelectOption } from 'shared/components/inputs/select-input/select-input.component';

export const CORPORATE_OPTIONS: SelectOption[] = [
  { value: 'corp1', label: 'Aurex Consulting Group' },
  { value: 'corp2', label: 'Avanta Energy Services' },
  { value: 'corp3', label: 'Anton Global Solutions' },
]

export const TRIP_FOR_OPTIONS: SelectOption[] = [
  { value: 'business', label: 'Business' },
  { value: 'personal', label: 'Personal' },
  { value: 'group',    label: 'Group' },
]

export const DESTINATION_OPTIONS: SelectOption[] = [
  { value: 'med',       label: 'Mediterranean' },
  { value: 'caribbean', label: 'Caribbean' },
  { value: 'asia',      label: 'Asia' },
  { value: 'alaska',    label: 'Alaska' },
]

export const INCLUDING_SERVICES_OPTIONS: SelectOption[] = [
  { value: 'flight',   label: 'Flight' },
  { value: 'hotel',    label: 'Hotel' },
  { value: 'transfer', label: 'Transfer' },
  { value: 'tours',    label: 'Tours' },
]

export const EXCURSION_TYPE_OPTIONS: SelectOption[] = [
  { value: 'adventure', label: 'Adventure' },
  { value: 'cultural',  label: 'Cultural' },
  { value: 'nature',    label: 'Nature' },
]
