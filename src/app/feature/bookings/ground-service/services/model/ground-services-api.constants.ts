import { environment } from '../../../../../../environments/environment';

export const GROUND_SERVICES_API_URL = `${environment.API_URL}/api`;

export type GroundServiceName =
  | 'hotel'
  | 'cab'
  | 'train'
  | 'cruise'
  | 'esim'
  | 'excursion'
  | 'insurance'
  | 'holiday_packages'
  | 'visa';
