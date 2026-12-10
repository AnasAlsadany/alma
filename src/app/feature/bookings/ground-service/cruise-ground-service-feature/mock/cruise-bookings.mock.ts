export interface CruiseBooking {
  trip_id: string;
  trip_name: string;
  cruise: string;
  location: string;
  supplier_code: string;
  booking_type: string;
  corporate_name: string;
  traveler_name: string;
  start_date: string;
  end_date: string;
  booked_on_date: string;
  price: string;
  status: string;
}

export const CRUISE_BOOKINGS_MOCK: CruiseBooking[] = [
  { trip_id: '101839', trip_name: 'Caribbean business week', cruise: 'Eastern Caribbean', location: 'Miami, FL', supplier_code: '101839', booking_type: 'Business', corporate_name: 'Aurex Consulting Group', traveler_name: 'Lina Badran', start_date: '10-06-2025', end_date: '25-06-2025', booked_on_date: '10-06-2025', price: 'SAR 2,700', status: 'Booked' },
  { trip_id: '101664', trip_name: 'Summer islands', cruise: 'Western Caribbean', location: 'Galveston, TX', supplier_code: '101664', booking_type: 'Personal', corporate_name: 'Avanta Energy Services', traveler_name: 'Ahmed Saadi', start_date: '15-07-2025', end_date: '30-07-2025', booked_on_date: '11-06-2025', price: 'SAR 1,690', status: 'In Progress' },
  { trip_id: '101797', trip_name: 'Southern route', cruise: 'Southern Caribbean', location: 'San Juan, PR', supplier_code: '101797', booking_type: 'Personal', corporate_name: 'Axton Global Solutions', traveler_name: 'Tariq Dossary', start_date: '14-06-2025', end_date: '28-06-2025', booked_on_date: '14-06-2025', price: 'SAR 3,225', status: 'Cancelled' },
  { trip_id: '101790', trip_name: 'Northern loop', cruise: 'Northern Caribbean', location: 'Port Canaveral, FL', supplier_code: '101790', booking_type: 'Guest', corporate_name: 'BrightPath Technologies', traveler_name: 'Reem Qahtani', start_date: '18-06-2025', end_date: '02-07-2025', booked_on_date: '18-06-2025', price: 'SAR 3,675', status: 'Draft' },
  { trip_id: '101701', trip_name: 'Central charter', cruise: 'Central Caribbean', location: 'Tampa, FL', supplier_code: '101701', booking_type: 'Business', corporate_name: 'BlueOrbit Travel Solutions', traveler_name: 'Omar Harbi', start_date: '22-06-2025', end_date: '07-07-2025', booked_on_date: '22-06-2025', price: 'SAR 3,340', status: 'Booked' },
  { trip_id: '101667', trip_name: 'South America coast', cruise: 'Northern Coast of South America', location: 'Bridgetown, Barbados', supplier_code: '101667', booking_type: 'LTA', corporate_name: 'BrightEdge Technologies LLC', traveler_name: 'Hala Mutairi', start_date: '26-06-2025', end_date: '11-07-2025', booked_on_date: '26-06-2025', price: 'SAR 1,575', status: 'In Progress' },
  { trip_id: '101666', trip_name: 'Bahamas getaway', cruise: 'Bahamas', location: 'Nassau, Bahamas', supplier_code: '101666', booking_type: 'Business', corporate_name: 'BrightEdge Technologies GmbH', traveler_name: 'Khalid Shehri', start_date: '05-06-2025', end_date: '20-06-2025', booked_on_date: '05-06-2025', price: 'SAR 2,925', status: 'Cancelled' },
  { trip_id: '101667', trip_name: 'Havana circuit', cruise: 'Cuba', location: 'Havana, Cuba', supplier_code: '101667', booking_type: 'Guest', corporate_name: 'BrightEdge Technologies Inc', traveler_name: 'Mariam Ghamdi', start_date: '19-06-2025', end_date: '04-07-2025', booked_on_date: '19-06-2025', price: 'SAR 1,465', status: 'Draft' },
  { trip_id: '101568', trip_name: 'Jamaica run', cruise: 'Jamaica', location: 'Montego Bay, Jamaica', supplier_code: '101568', booking_type: 'Business', corporate_name: 'BrightEdge Technologies Ltd', traveler_name: 'Noura Rashid', start_date: '23-06-2025', end_date: '08-07-2025', booked_on_date: '23-06-2025', price: 'SAR 1,915', status: 'Booked' },
  { trip_id: '101558', trip_name: 'Puerto Rico sail', cruise: 'Puerto Rico', location: 'San Juan, PR', supplier_code: '101558', booking_type: 'Business', corporate_name: 'BrightEdge Technologies GmbH', traveler_name: 'Samir Nasser', start_date: '28-06-2025', end_date: '13-07-2025', booked_on_date: '28-06-2025', price: 'SAR 3,490', status: 'In Progress' },
];
