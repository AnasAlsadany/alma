export interface InsuranceBooking {
  trip_id: string;
  traveler_name: string;
  insurance_name: string;
  start_date: string;
  end_date: string;
  price: string;
  status: string;
}

export const INSURANCE_BOOKINGS_MOCK: InsuranceBooking[] = [
  { trip_id: '101664', traveler_name: 'Ahmed Saadi', insurance_name: 'Schengen Area Coverage', start_date: '15-07-2025', end_date: '30-07-2025', price: 'SAR 250', status: 'Booked' },
  { trip_id: '101797', traveler_name: 'Tariq Dossary', insurance_name: 'Hotel Stay Protection Plan', start_date: '01-08-2025', end_date: '15-08-2025', price: 'SAR 145', status: 'In Progress' },
  { trip_id: '101790', traveler_name: 'Reem Qahtani', insurance_name: 'International Travel Insurance', start_date: '18-06-2025', end_date: '02-07-2025', price: 'SAR 120', status: 'Cancelled' },
  { trip_id: '101839', traveler_name: 'Lina Badran', insurance_name: 'International Travel Insurance', start_date: '10-06-2025', end_date: '25-06-2025', price: 'SAR 135', status: 'Draft' },
  { trip_id: '101701', traveler_name: 'Omar Harbi', insurance_name: 'Schengen Area Coverage', start_date: '22-06-2025', end_date: '07-07-2025', price: 'SAR 480', status: 'Booked' },
  { trip_id: '101667', traveler_name: 'Hala Mutairi', insurance_name: 'Hotel Stay Protection Plan', start_date: '26-06-2025', end_date: '11-07-2025', price: 'SAR 190', status: 'In Progress' },
  { trip_id: '101666', traveler_name: 'Khalid Shehri', insurance_name: 'International Travel Insurance', start_date: '05-06-2025', end_date: '20-06-2025', price: 'SAR 90', status: 'Cancelled' },
  { trip_id: '101667', traveler_name: 'Mariam Ghamdi', insurance_name: 'Schengen Area Coverage', start_date: '19-06-2025', end_date: '04-07-2025', price: 'SAR 520', status: 'Draft' },
  { trip_id: '101568', traveler_name: 'Noura Rashid', insurance_name: 'Hotel Stay Protection Plan', start_date: '23-06-2025', end_date: '08-07-2025', price: 'SAR 115', status: 'Booked' },
  { trip_id: '101558', traveler_name: 'Samir Nasser', insurance_name: 'International Travel Insurance', start_date: '28-06-2025', end_date: '13-07-2025', price: 'SAR 630', status: 'In Progress' },
];
