export interface InsuranceRequestQueueItem {
  trip_id: string;
  traveler_name: string;
  insurance_name: string;
  corporate_name: string;
  supplier_code: string;
  start_date: string;
  end_date: string;
  price: string;
  status: string;
}

export const INSURANCE_REQUEST_QUEUE_MOCK: InsuranceRequestQueueItem[] = [
  { trip_id: '101839', traveler_name: 'Lina Badran', insurance_name: 'International Travel Insurance', corporate_name: 'Aurex Consulting Group', supplier_code: '101839', start_date: '10-06-2025', end_date: '25-06-2025', price: 'SAR 135', status: 'Refundable' },
  { trip_id: '101664', traveler_name: 'Ahmed Saadi', insurance_name: 'Schengen Area Coverage', corporate_name: 'Avanta Energy Services', supplier_code: '101664', start_date: '15-07-2025', end_date: '30-07-2025', price: 'SAR 250', status: 'Non Refundable' },
  { trip_id: '101797', traveler_name: 'Tariq Dossary', insurance_name: 'Hotel Stay Protection Plan', corporate_name: 'Axton Global Solutions', supplier_code: '101797', start_date: '01-08-2025', end_date: '15-08-2025', price: 'SAR 145', status: 'Refundable' },
  { trip_id: '101790', traveler_name: 'Reem Qahtani', insurance_name: 'International Travel Insurance', corporate_name: 'BrightPath Technologies', supplier_code: '101790', start_date: '18-06-2025', end_date: '02-07-2025', price: 'SAR 120', status: 'Non Refundable' },
  { trip_id: '101701', traveler_name: 'Omar Harbi', insurance_name: 'Schengen Area Coverage', corporate_name: 'BlueOrbit Travel Solutions', supplier_code: '101701', start_date: '22-06-2025', end_date: '07-07-2025', price: 'SAR 480', status: 'Refundable' },
  { trip_id: '101667', traveler_name: 'Hala Mutairi', insurance_name: 'Hotel Stay Protection Plan', corporate_name: 'BrightEdge Technologies LLC', supplier_code: '101667', start_date: '26-06-2025', end_date: '11-07-2025', price: 'SAR 190', status: 'Non Refundable' },
  { trip_id: '101666', traveler_name: 'Khalid Shehri', insurance_name: 'International Travel Insurance', corporate_name: 'BrightEdge Technologies GmbH', supplier_code: '101666', start_date: '05-06-2025', end_date: '20-06-2025', price: 'SAR 90', status: 'Refundable' },
  { trip_id: '101667', traveler_name: 'Mariam Ghamdi', insurance_name: 'Schengen Area Coverage', corporate_name: 'BrightEdge Technologies Inc', supplier_code: '101667', start_date: '19-06-2025', end_date: '04-07-2025', price: 'SAR 520', status: 'Non Refundable' },
  { trip_id: '101568', traveler_name: 'Noura Rashid', insurance_name: 'Hotel Stay Protection Plan', corporate_name: 'BrightEdge Technologies Ltd', supplier_code: '101568', start_date: '23-06-2025', end_date: '08-07-2025', price: 'SAR 115', status: 'Refundable' },
  { trip_id: '101558', traveler_name: 'Samir Nasser', insurance_name: 'International Travel Insurance', corporate_name: 'BrightEdge Technologies GmbH', supplier_code: '101558', start_date: '28-06-2025', end_date: '13-07-2025', price: 'SAR 630', status: 'Refundable' },
];
