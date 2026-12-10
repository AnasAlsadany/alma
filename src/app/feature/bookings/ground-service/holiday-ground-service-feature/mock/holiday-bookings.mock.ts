export interface HolidayBooking {
  trip_id: string;
  package_name: string;
  booking_type: string;
  corporate_name: string;
  traveler_name: string;
  start_date: string;
  end_date: string;
  status: string;
}

export const HOLIDAY_BOOKINGS_MOCK: HolidayBooking[] = [
  { trip_id: '101664', package_name: 'Red Sea Diving Adventure', booking_type: 'Personal', corporate_name: 'Avanta Energy Services', traveler_name: 'Ahmed Saadi', start_date: '15-07-2025', end_date: '30-07-2025', status: 'Booked' },
  { trip_id: '101797', package_name: 'Riyadh City Discovery', booking_type: 'Personal', corporate_name: 'Axton Global Solutions', traveler_name: 'Tariq Dossary', start_date: '01-08-2025', end_date: '15-08-2025', status: 'In Progress' },
  { trip_id: '101790', package_name: 'Cultural Heritage Tour', booking_type: 'Guest', corporate_name: 'BrightPath Technologies', traveler_name: 'Reem Qahtani', start_date: '18-06-2025', end_date: '02-07-2025', status: 'Cancelled' },
  { trip_id: '101839', package_name: 'Arabian Desert Escape', booking_type: 'Business', corporate_name: 'Aurex Consulting Group', traveler_name: 'Lina Badran', start_date: '10-06-2025', end_date: '25-06-2025', status: 'Draft' },
  { trip_id: '101701', package_name: 'Mountain Escape Retreat', booking_type: 'Business', corporate_name: 'BlueOrbit Travel Solutions', traveler_name: 'Omar Harbi', start_date: '22-06-2025', end_date: '07-07-2025', status: 'Booked' },
  { trip_id: '101667', package_name: 'Eastern Coastline Drive', booking_type: 'LTA', corporate_name: 'BrightEdge Technologies LLC', traveler_name: 'Hala Mutairi', start_date: '26-06-2025', end_date: '11-07-2025', status: 'In Progress' },
  { trip_id: '101666', package_name: 'Jeddah Beach Family Weekend', booking_type: 'Business', corporate_name: 'BrightEdge Technologies GmbH', traveler_name: 'Khalid Shehri', start_date: '05-06-2025', end_date: '20-06-2025', status: 'Cancelled' },
  { trip_id: '101667', package_name: 'AlUla History & Luxury Tour', booking_type: 'Guest', corporate_name: 'BrightEdge Technologies Inc', traveler_name: 'Mariam Ghamdi', start_date: '19-06-2025', end_date: '04-07-2025', status: 'Draft' },
  { trip_id: '101568', package_name: 'Northern Safari Experience', booking_type: 'Business', corporate_name: 'BrightEdge Technologies Ltd', traveler_name: 'Noura Rashid', start_date: '23-06-2025', end_date: '08-07-2025', status: 'Booked' },
  { trip_id: '101558', package_name: 'Island Getaway Special', booking_type: 'Business', corporate_name: 'BrightEdge Technologies GmbH', traveler_name: 'Samir Nasser', start_date: '28-06-2025', end_date: '13-07-2025', status: 'In Progress' },
];
