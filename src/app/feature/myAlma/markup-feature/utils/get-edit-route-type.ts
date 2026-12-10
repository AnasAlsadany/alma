import type { MarkupTabType } from '../models/markup.model';

const TAB_TO_ROUTE: Record<MarkupTabType, string> = {
  FLIGHT: 'flight',
  HOTEL: 'hotel',
  CAB: 'cab',
  TRAIN: 'train',
  CRUISE: 'cruise',
  HOLIDAYS: 'holidays',
  VISA: 'visa',
  INSURANCE: 'insurance',
  ESIM: 'esim',
  EXCURSION: 'excursion',
  CORPORATE: 'corporate',
};

export function getEditRouteType(tab: MarkupTabType): string {
  return TAB_TO_ROUTE[tab] ?? 'flight';
}
