export interface VisaRequestQueueItem {
  trip_id: string;
  country: string;
  visa_type: string;
  corporate_name: string;
  traveler_name: string;
  departure_date: string;
  return_date: string;
  price: string;
  supplier_code: string;
  status: string;
}

export const VISA_REQUEST_QUEUE_MOCK: VisaRequestQueueItem[] = [
  { trip_id: '101839', country: 'France', visa_type: 'Single Entry', corporate_name: 'Aurex Consulting Group', traveler_name: 'Lina Badran', departure_date: '10-06-2025', return_date: '20-06-2025', price: 'SAR 135', supplier_code: '101839', status: 'Refundable' },
  { trip_id: '101664', country: 'United Kingdom', visa_type: 'Multi Entry', corporate_name: 'Avanta Energy Services', traveler_name: 'Ahmed Saadi', departure_date: '15-07-2025', return_date: '30-07-2025', price: 'SAR 250', supplier_code: '101664', status: 'Non Refundable' },
  { trip_id: '101797', country: 'Germany', visa_type: 'Single Entry', corporate_name: 'Axton Global Solutions', traveler_name: 'Tariq Dossary', departure_date: '01-08-2025', return_date: '15-08-2025', price: 'SAR 145', supplier_code: '101797', status: 'Refundable' },
  { trip_id: '101790', country: 'Italy', visa_type: 'Multi Entry', corporate_name: 'BrightPath Technologies', traveler_name: 'Reem Qahtani', departure_date: '18-06-2025', return_date: '02-07-2025', price: 'SAR 120', supplier_code: '101790', status: 'Non Refundable' },
  { trip_id: '101701', country: 'Canada', visa_type: 'Single Entry', corporate_name: 'BlueOrbit Travel Solutions', traveler_name: 'Omar Harbi', departure_date: '22-06-2025', return_date: '07-07-2025', price: 'SAR 480', supplier_code: '101701', status: 'Refundable' },
  { trip_id: '101667', country: 'Japan', visa_type: 'Multi Entry', corporate_name: 'BrightEdge Technologies LLC', traveler_name: 'Hala Mutairi', departure_date: '26-06-2025', return_date: '11-07-2025', price: 'SAR 190', supplier_code: '101667', status: 'Non Refundable' },
  { trip_id: '101666', country: 'UAE', visa_type: 'Single Entry', corporate_name: 'BrightEdge Technologies GmbH', traveler_name: 'Khalid Shehri', departure_date: '05-06-2025', return_date: '20-06-2025', price: 'SAR 90', supplier_code: '101666', status: 'Refundable' },
  { trip_id: '101667', country: 'Australia', visa_type: 'Multi Entry', corporate_name: 'BrightEdge Technologies Inc', traveler_name: 'Mariam Ghamdi', departure_date: '19-06-2025', return_date: '04-07-2025', price: 'SAR 520', supplier_code: '101667', status: 'Non Refundable' },
  { trip_id: '101568', country: 'Turkey', visa_type: 'Single Entry', corporate_name: 'BrightEdge Technologies Ltd', traveler_name: 'Noura Rashid', departure_date: '23-06-2025', return_date: '08-07-2025', price: 'SAR 115', supplier_code: '101568', status: 'Refundable' },
  { trip_id: '101558', country: 'USA', visa_type: 'Multi Entry', corporate_name: 'BrightEdge Technologies Gr', traveler_name: 'Samir Nasser', departure_date: '01-12-2025', return_date: '15-01-2026', price: 'SAR 630', supplier_code: '101558', status: 'Refundable' },
];
