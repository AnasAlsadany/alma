export type TripType = 'One Way' | 'Round Trip' | 'Multi City';
export interface FlightSearchCriteria {
    tripType: TripType;
    from: string;
    from_code?: string;
    to: string;
    to_code?: string;
    departureDate: string;
    returnDate?: string;
    travelers: number;
    cabinClass: 'Economy' | 'Business' | 'First' | 'Premium Economy';
}
export interface FlightSegment {
    departureTime: string;
    arrivalTime: string;
    departureCode: string;
    arrivalCode: string;
    duration: string;
    stopsLabel: string;
    seatsLeft?: number;
    tags?: string[];
}
export interface FlightOption {
    id: string;
    airline: string;
    airlineCode: string;
    airlineColor: string;
    fareType: string;
    refundable: boolean;
    price: number;
    currency: string;
    seatInfo: string;
    badges: string[];
    duration: string;
    routeLabel: string;
    segments: FlightSegment[];
    perks?: string[];
    category: 'recommended' | 'other';
}
export type TimeKey = 'early' | 'morning' | 'afternoon' | 'evening';
export interface FilterPayload {
    price: number;
    search: string;
    departure: TimeKey[];
    arrival: TimeKey[];
    airlines: string[];
    airports: string[];
}
export const AIRLINES = [
    { id: 1, name: 'Air Arabia', price: 344 },
    { id: 2, name: 'AJet', price: 2850 },
    { id: 3, name: 'Biman Bangladesh', price: 2183 },
    { id: 4, name: 'EgyptAir', price: 1362 }
];
export const AIRPORTS = [
    { id: 1, name: 'Abu Dhabi', code: 'AUH', price: 376 },
    { id: 2, name: 'Dubai Bus Station', code: 'DXB', price: 415 },
    { id: 3, name: 'Sharjah', code: 'SHJ', price: 344 }
];
export const TIMINGS: Record<'departure' | 'arrival', {
    label: string;
    time: string;
    icon?: string;
}[]> = {
    departure: [
        { label: 'Early Morning', time: '12am - 5am', icon: 'bi-brightness-alt-high-fill' },
        { label: 'Morning', time: '5am - 12pm', icon: 'bi-sunrise-fill' },
        { label: 'Afternoon', time: '12pm - 5pm', icon: 'bi-cloud-sun-fill' },
        { label: 'Evening', time: '5pm - 12am', icon: 'bi-moon-stars-fill' }
    ],
    arrival: [
        { label: 'Early Morning', time: '12am - 5am', icon: 'bi-brightness-alt-high-fill' },
        { label: 'Morning', time: '5am - 12pm', icon: 'bi-sunrise-fill' },
        { label: 'Afternoon', time: '12pm - 5pm', icon: 'bi-cloud-sun-fill' },
        { label: 'Evening', time: '5pm - 12am', icon: 'bi-moon-stars-fill' }
    ]
};
export const MOCK_FLIGHTS: FlightOption[] = [
    {
        id: 'FL-1001',
        airline: 'Air Arabia',
        airlineCode: 'G9 1106',
        airlineColor: '#e63946',
        fareType: 'Corporate',
        refundable: true,
        price: 291,
        currency: 'SAR',
        seatInfo: '1 Seat Left • Refundable',
        badges: ['Non Stop', '20 Seats Left'],
        duration: '2 h 45 m',
        routeLabel: 'JED - SHJ',
        category: 'recommended',
        perks: ['A corporate fare is available for this route. Switching to the recommended flight could save SAR 100 on this booking.'],
        segments: [
            {
                departureTime: '16:50',
                arrivalTime: '20:35',
                departureCode: 'JED',
                arrivalCode: 'SHJ',
                duration: '2 h 45 m',
                stopsLabel: 'Non Stop',
                seatsLeft: 20,
                tags: ['Flexi', 'Amadeus']
            },
            {
                departureTime: '04:00',
                arrivalTime: '05:50',
                departureCode: 'JED',
                arrivalCode: 'SHJ',
                duration: '2 h 45 m',
                stopsLabel: 'Non Stop',
                seatsLeft: 8,
                tags: ['Amadeus']
            },
            {
                departureTime: '05:00',
                arrivalTime: '06:50',
                departureCode: 'JED',
                arrivalCode: 'SHJ',
                duration: '2 h 45 m',
                stopsLabel: 'Non Stop',
                seatsLeft: 18,
                tags: ['Corporate', 'Amadeus']
            }
        ]
    },
    {
        id: 'FL-1002',
        airline: 'Ethiad Airways',
        airlineCode: 'EY 2014',
        airlineColor: '#1d3557',
        fareType: 'Corporate',
        refundable: false,
        price: 362,
        currency: 'SAR',
        seatInfo: '20 Seats Left • Non-Refundable',
        badges: ['1 Stop'],
        duration: '2 h 45 m',
        routeLabel: 'JED - AUH',
        category: 'other',
        segments: [
            {
                departureTime: '02:50',
                arrivalTime: '06:35',
                departureCode: 'JED',
                arrivalCode: 'AUH',
                duration: '2 h 45 m',
                stopsLabel: 'Non Stop',
                seatsLeft: 20,
                tags: ['Corporate']
            }
        ]
    },
    {
        id: 'FL-1003',
        airline: 'Flynas',
        airlineCode: 'XY 303',
        airlineColor: '#17a2b8',
        fareType: 'Corporate',
        refundable: true,
        price: 347,
        currency: 'SAR',
        seatInfo: 'Upgrade Available',
        badges: ['Non Stop'],
        duration: '3 h 5 m',
        routeLabel: 'JED - DXB',
        category: 'other',
        segments: [
            {
                departureTime: '09:45',
                arrivalTime: '13:50',
                departureCode: 'JED',
                arrivalCode: 'DXB',
                duration: '3 h 5 m',
                stopsLabel: 'Non Stop',
                seatsLeft: 10,
                tags: ['Upgrade Available']
            },
            {
                departureTime: '16:50',
                arrivalTime: '20:35',
                departureCode: 'JED',
                arrivalCode: 'SHJ',
                duration: '2 h 45 m',
                stopsLabel: 'Non Stop',
                seatsLeft: 20,
                tags: ['Flexi', 'Amadeus']
            },
            {
                departureTime: '04:00',
                arrivalTime: '05:50',
                departureCode: 'JED',
                arrivalCode: 'SHJ',
                duration: '2 h 45 m',
                stopsLabel: 'Non Stop',
                seatsLeft: 8,
                tags: ['Amadeus']
            },
            {
                departureTime: '05:00',
                arrivalTime: '06:50',
                departureCode: 'JED',
                arrivalCode: 'SHJ',
                duration: '2 h 45 m',
                stopsLabel: 'Non Stop',
                seatsLeft: 18,
                tags: ['Corporate', 'Amadeus']
            },
            {
                departureTime: '16:50',
                arrivalTime: '20:35',
                departureCode: 'JED',
                arrivalCode: 'SHJ',
                duration: '2 h 45 m',
                stopsLabel: 'Non Stop',
                seatsLeft: 20,
                tags: ['Flexi', 'Amadeus']
            },
            {
                departureTime: '04:00',
                arrivalTime: '05:50',
                departureCode: 'JED',
                arrivalCode: 'SHJ',
                duration: '2 h 45 m',
                stopsLabel: 'Non Stop',
                seatsLeft: 8,
                tags: ['Amadeus']
            },
            {
                departureTime: '05:00',
                arrivalTime: '06:50',
                departureCode: 'JED',
                arrivalCode: 'SHJ',
                duration: '2 h 45 m',
                stopsLabel: 'Non Stop',
                seatsLeft: 18,
                tags: ['Corporate', 'Amadeus']
            },
            {
                departureTime: '16:50',
                arrivalTime: '20:35',
                departureCode: 'JED',
                arrivalCode: 'SHJ',
                duration: '2 h 45 m',
                stopsLabel: 'Non Stop',
                seatsLeft: 20,
                tags: ['Flexi', 'Amadeus']
            },
            {
                departureTime: '04:00',
                arrivalTime: '05:50',
                departureCode: 'JED',
                arrivalCode: 'SHJ',
                duration: '2 h 45 m',
                stopsLabel: 'Non Stop',
                seatsLeft: 8,
                tags: ['Amadeus']
            },
            {
                departureTime: '05:00',
                arrivalTime: '06:50',
                departureCode: 'JED',
                arrivalCode: 'SHJ',
                duration: '2 h 45 m',
                stopsLabel: 'Non Stop',
                seatsLeft: 18,
                tags: ['Corporate', 'Amadeus']
            },
            {
                departureTime: '16:50',
                arrivalTime: '20:35',
                departureCode: 'JED',
                arrivalCode: 'SHJ',
                duration: '2 h 45 m',
                stopsLabel: 'Non Stop',
                seatsLeft: 20,
                tags: ['Flexi', 'Amadeus']
            },
            {
                departureTime: '04:00',
                arrivalTime: '05:50',
                departureCode: 'JED',
                arrivalCode: 'SHJ',
                duration: '2 h 45 m',
                stopsLabel: 'Non Stop',
                seatsLeft: 8,
                tags: ['Amadeus']
            },
            {
                departureTime: '05:00',
                arrivalTime: '06:50',
                departureCode: 'JED',
                arrivalCode: 'SHJ',
                duration: '2 h 45 m',
                stopsLabel: 'Non Stop',
                seatsLeft: 18,
                tags: ['Corporate', 'Amadeus']
            }
        ]
    },
    {
        id: 'FL-1004',
        airline: 'Saudi Airlines',
        airlineCode: 'SV 1018',
        airlineColor: '#006d77',
        fareType: 'Corporate',
        refundable: true,
        price: 305,
        currency: 'SAR',
        seatInfo: '8 Seats Left • Non-Refundable',
        badges: ['Non Stop'],
        duration: '2 h 45 m',
        routeLabel: 'JED - SHJ',
        category: 'other',
        segments: [
            {
                departureTime: '06:00',
                arrivalTime: '07:50',
                departureCode: 'JED',
                arrivalCode: 'SHJ',
                duration: '2 h 45 m',
                stopsLabel: 'Non Stop',
                seatsLeft: 8,
                tags: ['Flexi']
            }
        ]
    },
    {
        id: 'FL-1005',
        airline: 'Flynas',
        airlineCode: 'XY 1020',
        airlineColor: '#f28482',
        fareType: 'Flexi',
        refundable: false,
        price: 299,
        currency: 'SAR',
        seatInfo: '18 Seats Left',
        badges: ['Non Stop'],
        duration: '2 h 45 m',
        routeLabel: 'JED - SHJ',
        category: 'other',
        segments: [
            {
                departureTime: '07:00',
                arrivalTime: '08:50',
                departureCode: 'JED',
                arrivalCode: 'SHJ',
                duration: '2 h 45 m',
                stopsLabel: 'Non Stop',
                seatsLeft: 18,
                tags: ['Flexi']
            }
        ]
    }
];
export const RECOMMENDED_FLIGHTS = MOCK_FLIGHTS.filter(flight => flight.category === 'recommended');
export const OTHER_FLIGHTS = MOCK_FLIGHTS.filter(flight => flight.category === 'other');
