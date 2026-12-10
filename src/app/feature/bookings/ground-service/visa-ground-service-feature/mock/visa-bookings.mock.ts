export interface VisaBooking {
  trip_id: string;
  country: string;
  traveler_name: string;
  departure_date: string;
  return_date: string;
  visa_type: string;
  price: string;
  status: string;
}

export const VISA_BOOKINGS_MOCK: VisaBooking[] = [
  { trip_id: '101664', country: 'United Kingdom', traveler_name: 'Ahmed Saadi', departure_date: '15-07-2025', return_date: '30-07-2025', visa_type: 'Multi Entry', price: 'SAR 250', status: 'Booked' },
  { trip_id: '101797', country: 'Germany', traveler_name: 'Tariq Dossary', departure_date: '01-08-2025', return_date: '15-08-2025', visa_type: 'Single Entry', price: 'SAR 145', status: 'In Progress' },
  { trip_id: '101790', country: 'Italy', traveler_name: 'Reem Qahtani', departure_date: '18-06-2025', return_date: '02-07-2025', visa_type: 'Multi Entry', price: 'SAR 120', status: 'Cancelled' },
  { trip_id: '101839', country: 'France', traveler_name: 'Lina Badran', departure_date: '10-06-2025', return_date: '20-06-2025', visa_type: 'Single Entry', price: 'SAR 135', status: 'Draft' },

  { trip_id: '101701', country: 'Canada', traveler_name: 'Omar Harbi', departure_date: '22-06-2025', return_date: '07-07-2025', visa_type: 'Single Entry', price: 'SAR 480', status: 'Booked' },
  { trip_id: '101667', country: 'Japan', traveler_name: 'Hala Mutairi', departure_date: '26-06-2025', return_date: '11-07-2025', visa_type: 'Multi Entry', price: 'SAR 190', status: 'In Progress' },
  { trip_id: '101666', country: 'UAE', traveler_name: 'Khalid Shehri', departure_date: '05-06-2025', return_date: '20-06-2025', visa_type: 'Single Entry', price: 'SAR 90', status: 'Cancelled' },
  { trip_id: '101667', country: 'Australia', traveler_name: 'Mariam Ghamdi', departure_date: '19-06-2025', return_date: '04-07-2025', visa_type: 'Multi Entry', price: 'SAR 520', status: 'Draft' },
  { trip_id: '101568', country: 'Turkey', traveler_name: 'Noura Rashid', departure_date: '23-06-2025', return_date: '08-07-2025', visa_type: 'Single Entry', price: 'SAR 115', status: 'Booked' },
  { trip_id: '101558', country: 'USA', traveler_name: 'Samir Nasser', departure_date: '01-12-2025', return_date: '15-01-2026', visa_type: 'Multi Entry', price: 'SAR 630', status: 'In Progress' },
];
