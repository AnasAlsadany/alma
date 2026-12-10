export interface ActiveBookingMapItem {
  id: string;
  travelerName: string;
  corporateName: string;
  city: string;
  country: string;
  lat: number;
  lng: number;
  avatar: string;
  status: 'ongoing' | 'upcoming';
  startDate: string;
  endDate: string;
}
