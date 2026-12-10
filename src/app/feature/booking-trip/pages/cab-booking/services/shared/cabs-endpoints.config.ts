import { CabsType } from './cabs-type.enum';

export type CabsEndpoints = Readonly<{
  search: string;
  vehicleDetails: (id: string | number) => string;
  book: string;
  myBookings: string;
  approval?: (bookingId: string | number) => string;
}>;

export const CABS_ENDPOINTS: Record<CabsType, CabsEndpoints> = {
  [CabsType.Transfer]: {
    search: '/cabs/transfers/search',
    vehicleDetails: (id) => `/cabs/transfers/vehicles/${id}/details`,
    book: 'cabs/transfers/book',
    myBookings: '/cabs/transfers/my-bookings',
    approval: (id) => `/cabs/transfers/${id}/approval`,
  },
  [CabsType.Rental]: {
    search: '/cabs/rentals/search',
    vehicleDetails: (id) => `/cabs/rentals/vehicles/${id}/details`,
    book: 'cabs/rentals/book',
    myBookings: '/cabs/rentals/my-bookings',
  },
} as const;

