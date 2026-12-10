export interface HotelRequestQueueItem {
  trip_id: string;
  hotel_name: string;
  corporate_name: string;
  traveler_name: string;
  supplier_code: string;
  booking_type: string;
  status: string;
  check_in: string;
  check_out: string;
}

export const HOTEL_REQUEST_QUEUE_MOCK: HotelRequestQueueItem[] = [
  {
    trip_id: 'HTL-001',
    hotel_name: 'Ritz-Carlton',
    corporate_name: 'Aurex Consulting Group',
    traveler_name: 'Ahmed Raisi',
    supplier_code: '101839',
    booking_type: 'Business',
    status: 'Refundable',
    check_in: '10-06-2025',
    check_out: '13-06-2025',
  },
  {
    trip_id: 'HTL-002',
    hotel_name: 'Marriott Inn',
    corporate_name: 'Avanta Energy Services',
    traveler_name: 'Amani Al Zahrani',
    supplier_code: '101664',
    booking_type: 'Personal',
    status: 'Non Refundable',
    check_in: '11-06-2025',
    check_out: '14-06-2025',
  },
  {
    trip_id: 'HTL-003',
    hotel_name: 'Hilton Resort',
    corporate_name: 'Axton Global Solutions',
    traveler_name: 'Ahmed Al Faisal',
    supplier_code: '101797',
    booking_type: 'Personal',
    status: 'Refundable',
    check_in: '14-06-2025',
    check_out: '17-06-2025',
  },
  {
    trip_id: 'HTL-004',
    hotel_name: 'Crowne Heights Hotel',
    corporate_name: 'BrightPath Technologies',
    traveler_name: 'Faisal Al Harbi',
    supplier_code: '101923',
    booking_type: 'Guest',
    status: 'Non Refundable',
    check_in: '15-06-2025',
    check_out: '18-06-2025',
  },
  {
    trip_id: 'HTL-005',
    hotel_name: 'Hyatt Vista',
    corporate_name: 'BlueOrbit Travel Solutions',
    traveler_name: 'Yasir Mohammed',
    supplier_code: '102045',
    booking_type: 'LTA',
    status: 'Refundable',
    check_in: '16-06-2025',
    check_out: '19-06-2025',
  },
  {
    trip_id: 'HTL-006',
    hotel_name: 'Radisson Suites',
    corporate_name: 'BrightEdge Technologies LLC',
    traveler_name: 'Noura Al Rashid',
    supplier_code: '102156',
    booking_type: 'Business',
    status: 'Non Refundable',
    check_in: '17-06-2025',
    check_out: '20-06-2025',
  },
  {
    trip_id: 'HTL-007',
    hotel_name: 'Four Seasons Retreat',
    corporate_name: 'BrightEdge Technologies GmbH',
    traveler_name: 'Khalid Al Nasser',
    supplier_code: '102267',
    booking_type: 'Personal',
    status: 'Refundable',
    check_in: '18-06-2025',
    check_out: '21-06-2025',
  },
  {
    trip_id: 'HTL-008',
    hotel_name: 'Sheraton Hotel',
    corporate_name: 'BrightEdge Technologies Inc',
    traveler_name: 'Rami Al Dossari',
    supplier_code: '102378',
    booking_type: 'Business',
    status: 'Non Refundable',
    check_in: '19-06-2025',
    check_out: '22-06-2025',
  },
  {
    trip_id: 'HTL-009',
    hotel_name: 'InterContinental Hotel',
    corporate_name: 'BrightEdge Technologies Ltd',
    traveler_name: 'Laila Al Otaibi',
    supplier_code: '102489',
    booking_type: 'Guest',
    status: 'Refundable',
    check_in: '20-06-2025',
    check_out: '23-06-2025',
  },
  {
    trip_id: 'HTL-010',
    hotel_name: 'Sofitel Hotel',
    corporate_name: 'Aurex Consulting Group',
    traveler_name: 'Neem Youssef',
    supplier_code: '102590',
    booking_type: 'LTA',
    status: 'Non Refundable',
    check_in: '21-06-2025',
    check_out: '24-06-2025',
  },
];
