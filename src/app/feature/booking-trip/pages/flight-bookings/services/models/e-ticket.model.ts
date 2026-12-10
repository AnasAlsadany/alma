export interface ETicketApiResponse {
    status: boolean;
    message: string;
    data?: ETicketData;
}
export interface ETicketData {
    booking_confirmation: {
        crs_ref: string;
        booked_date: string;
        booking_id: string;
        flight_emission: string;
    };
    traveler_details: Array<{
        traveler_name: string;
        traveler_type: string;
        frequent_flyer_no: string;
        e_ticket_no: string;
        barcode: string;
    }>;
    flight_information: Array<{
        airline: string;
        flight_number: string;
        departure_date: string;
        departure_time: string;
        departure_airport: string;
        departure_airport_code: string;
        departure_terminal: string;
        arrival_date: string;
        arrival_time: string;
        arrival_airport: string;
        arrival_airport_code: string;
        arrival_terminal: string;
        class: string;
        duration: string;
        aircraft_type: string;
    }>;
    inclusions?: Array<Array<{
        sector?: string;
        baggage?: string;
        meal?: string;
        seat?: string;
    }>>;
    cancellation_details: {
        changes_fee: string;
        cancellation_fee: string;
        fare_type: string;
    };
    important_information: string;
    customer_support: {
        email: string;
        contact_no: string;
        contact_person: string;
        working_days_timings: string;
    };
}
