export interface HolidayRequestQueueItem {
  trip_id: string;
  package_name: string;
  holiday_location: string;
  supplier_code: string;
  booking_type: string;
  corporate_name: string;
  traveler_name: string;
  booked_on_date: string;
  price: string;
  status: string;
}

export const HOLIDAY_REQUEST_QUEUE_MOCK: HolidayRequestQueueItem[] = [
  { trip_id: '101839', package_name: 'Arabian Desert Escape', holiday_location: "Rub' al Khali Desert", supplier_code: '101839', booking_type: 'Business', corporate_name: 'Aurex Consulting Group', traveler_name: 'Lina Badran', booked_on_date: '10-06-2025', price: 'SAR 2,700', status: 'Refundable' },
  { trip_id: '101664', package_name: 'Red Sea Diving Adventure', holiday_location: 'Red Sea, Jeddah', supplier_code: '101664', booking_type: 'Personal', corporate_name: 'Avanta Energy Services', traveler_name: 'Ahmed Saadi', booked_on_date: '11-06-2025', price: 'SAR 1,690', status: 'Non Refundable' },
  { trip_id: '101797', package_name: 'Riyadh City Discovery', holiday_location: 'Riyadh City', supplier_code: '101797', booking_type: 'Personal', corporate_name: 'Axton Global Solutions', traveler_name: 'Tariq Dossary', booked_on_date: '14-06-2025', price: 'SAR 3,225', status: 'Refundable' },
  { trip_id: '101790', package_name: 'Cultural Heritage Tour', holiday_location: 'Madain Saleh, AlUla', supplier_code: '101790', booking_type: 'Guest', corporate_name: 'BrightPath Technologies', traveler_name: 'Reem Qahtani', booked_on_date: '18-06-2025', price: 'SAR 3,675', status: 'Refundable' },
  { trip_id: '101701', package_name: 'Mountain Escape Retreat', holiday_location: 'Asir Mountains, Abha', supplier_code: '101701', booking_type: 'Business', corporate_name: 'BlueOrbit Travel Solutions', traveler_name: 'Omar Harbi', booked_on_date: '22-06-2025', price: 'SAR 3,340', status: 'Non Refundable' },
  { trip_id: '101667', package_name: 'Eastern Coastline Drive', holiday_location: 'Half Moon Bay, Dammam', supplier_code: '101667', booking_type: 'LTA', corporate_name: 'BrightEdge Technologies LLC', traveler_name: 'Hala Mutairi', booked_on_date: '26-06-2025', price: 'SAR 1,575', status: 'Non Refundable' },
  { trip_id: '101666', package_name: 'Jeddah Beach Family Weekend', holiday_location: 'North Corniche, Jeddah', supplier_code: '101666', booking_type: 'Business', corporate_name: 'BrightEdge Technologies GmbH', traveler_name: 'Khalid Shehri', booked_on_date: '05-06-2025', price: 'SAR 2,925', status: 'Refundable' },
  { trip_id: '101667', package_name: 'AlUla History & Luxury Tour', holiday_location: 'AlUla Rock Formations', supplier_code: '101667', booking_type: 'Guest', corporate_name: 'BrightEdge Technologies Inc', traveler_name: 'Mariam Ghamdi', booked_on_date: '19-06-2025', price: 'SAR 1,465', status: 'Refundable' },
  { trip_id: '101568', package_name: 'Northern Safari Experience', holiday_location: 'Harrat al Harrah, Tabuk', supplier_code: '101568', booking_type: 'Business', corporate_name: 'BrightEdge Technologies Ltd', traveler_name: 'Noura Rashid', booked_on_date: '23-06-2025', price: 'SAR 1,915', status: 'Non Refundable' },
  { trip_id: '101558', package_name: 'Island Getaway Special', holiday_location: 'Farasan Islands, Red Sea', supplier_code: '101558', booking_type: 'Business', corporate_name: 'BrightEdge Technologies GmbH', traveler_name: 'Samir Nasser', booked_on_date: '28-06-2025', price: 'SAR 3,490', status: 'Refundable' },
];
