export interface CruiseRequestQueueItem {
  trip_id: string;
  cruise: string;
  supplier_code: string;
  booking_type: string;
  corporate_name: string;
  traveler_name: string;
  booked_on_date: string;
  price: string;
  status: string;
}

export const CRUISE_REQUEST_QUEUE_MOCK: CruiseRequestQueueItem[] = [
  { trip_id: '101839', cruise: 'Eastern Caribbean', supplier_code: '101839', booking_type: 'Business', corporate_name: 'Aurex Consulting Group', traveler_name: 'Lina Badran', booked_on_date: '10-06-2025', price: 'SAR 2,700', status: 'Refundable' },
  { trip_id: '101664', cruise: 'Western Caribbean', supplier_code: '101664', booking_type: 'Personal', corporate_name: 'Avanta Energy Services', traveler_name: 'Ahmed Saadi', booked_on_date: '11-06-2025', price: 'SAR 1,690', status: 'Non Refundable' },
  { trip_id: '101797', cruise: 'Southern Caribbean', supplier_code: '101797', booking_type: 'Personal', corporate_name: 'Axton Global Solutions', traveler_name: 'Tariq Dossary', booked_on_date: '14-06-2025', price: 'SAR 3,225', status: 'Refundable' },
  { trip_id: '101790', cruise: 'Northern Caribbean', supplier_code: '101790', booking_type: 'Guest', corporate_name: 'BrightPath Technologies', traveler_name: 'Reem Qahtani', booked_on_date: '18-06-2025', price: 'SAR 3,675', status: 'Refundable' },
  { trip_id: '101701', cruise: 'Central Caribbean', supplier_code: '101701', booking_type: 'Business', corporate_name: 'BlueOrbit Travel Solutions', traveler_name: 'Omar Harbi', booked_on_date: '22-06-2025', price: 'SAR 3,340', status: 'Non Refundable' },
  { trip_id: '101667', cruise: 'Northern Coast of South America', supplier_code: '101667', booking_type: 'LTA', corporate_name: 'BrightEdge Technologies LLC', traveler_name: 'Hala Mutairi', booked_on_date: '26-06-2025', price: 'SAR 1,575', status: 'Non Refundable' },
  { trip_id: '101666', cruise: 'Bahamas', supplier_code: '101666', booking_type: 'Business', corporate_name: 'BrightEdge Technologies GmbH', traveler_name: 'Khalid Shehri', booked_on_date: '05-06-2025', price: 'SAR 2,925', status: 'Refundable' },
  { trip_id: '101667', cruise: 'Cuba', supplier_code: '101667', booking_type: 'Guest', corporate_name: 'BrightEdge Technologies Inc', traveler_name: 'Mariam Ghamdi', booked_on_date: '19-06-2025', price: 'SAR 1,465', status: 'Refundable' },
  { trip_id: '101568', cruise: 'Jamaica', supplier_code: '101568', booking_type: 'Business', corporate_name: 'BrightEdge Technologies Ltd', traveler_name: 'Noura Rashid', booked_on_date: '23-06-2025', price: 'SAR 1,915', status: 'Non Refundable' },
  { trip_id: '101558', cruise: 'Puerto Rico', supplier_code: '101558', booking_type: 'Business', corporate_name: 'BrightEdge Technologies GmbH', traveler_name: 'Samir Nasser', booked_on_date: '28-06-2025', price: 'SAR 3,490', status: 'Refundable' },
];
