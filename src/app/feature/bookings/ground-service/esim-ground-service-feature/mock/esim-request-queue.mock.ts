export interface EsimRequestQueueItem {
  trip_id: string;
  provider_name: string;
  esim_plan: string;
  traveler_name: string;
  start_date: string;
  end_date: string;
  booked_on_date: string;
  price: string;
  status: string;
}

export const ESIM_REQUEST_QUEUE_MOCK: EsimRequestQueueItem[] = [
  { trip_id: '101839', provider_name: 'Liberation Mobile', esim_plan: 'Local', traveler_name: 'Lina Badran', start_date: '10-06-2025', end_date: '25-06-2025', booked_on_date: '10-06-2025', price: 'SAR 2,700', status: 'Refundable' },
  { trip_id: '101664', provider_name: 'Airalo', esim_plan: 'Global', traveler_name: 'Ahmed Saadi', start_date: '15-07-2025', end_date: '30-07-2025', booked_on_date: '11-06-2025', price: 'SAR 1,690', status: 'Non Refundable' },
  { trip_id: '101797', provider_name: 'Nomad', esim_plan: 'Regional', traveler_name: 'Tariq Dossary', start_date: '01-08-2025', end_date: '15-08-2025', booked_on_date: '14-06-2025', price: 'SAR 3,225', status: 'Refundable' },
  { trip_id: '101790', provider_name: 'Holafly', esim_plan: 'Local', traveler_name: 'Reem Qahtani', start_date: '22-06-2025', end_date: '02-07-2025', booked_on_date: '18-06-2025', price: 'SAR 3,675', status: 'Non Refundable' },
  { trip_id: '101701', provider_name: 'Ubigi', esim_plan: 'Global', traveler_name: 'Omar Harbi', start_date: '05-09-2025', end_date: '15-10-2025', booked_on_date: '22-06-2025', price: 'SAR 3,340', status: 'Refundable' },
  { trip_id: '101667', provider_name: 'GigSky', esim_plan: 'Regional', traveler_name: 'Hala Mutairi', start_date: '18-07-2025', end_date: '28-07-2025', booked_on_date: '26-06-2025', price: 'SAR 1,575', status: 'Non Refundable' },
  { trip_id: '101666', provider_name: 'Truphone', esim_plan: 'Local', traveler_name: 'Khalid Shehri', start_date: '02-07-2025', end_date: '06-07-2025', booked_on_date: '05-06-2025', price: 'SAR 2,925', status: 'Refundable' },
  { trip_id: '101667', provider_name: 'SimOptions', esim_plan: 'Global', traveler_name: 'Mariam Ghamdi', start_date: '10-10-2025', end_date: '25-10-2025', booked_on_date: '19-06-2025', price: 'SAR 1,465', status: 'Non Refundable' },
  { trip_id: '101568', provider_name: 'BNESIM', esim_plan: 'Regional', traveler_name: 'Noura Rashid', start_date: '12-06-2025', end_date: '20-06-2025', booked_on_date: '23-06-2025', price: 'SAR 1,915', status: 'Refundable' },
  { trip_id: '101558', provider_name: 'Keepgo', esim_plan: 'Local', traveler_name: 'Samir Nasser', start_date: '01-12-2025', end_date: '15-01-2026', booked_on_date: '28-06-2025', price: 'SAR 3,490', status: 'Non Refundable' },
];
