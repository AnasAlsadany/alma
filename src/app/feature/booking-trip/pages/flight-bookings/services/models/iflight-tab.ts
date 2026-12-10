export type IFlightTab = 'Flight Information' | 'Fare Rule' | 'Upgrade' | 'Cancellation' | 'Date Change';
export interface Airline {
    name: string;
    code: string;
    craft: string;
    logo: string;
}
export interface FlightLocation {
    time: string;
    airport: string;
    code: string;
    terminal: string;
    city: string;
    airportName: string;
}
export interface IFlight {
    date: Date;
    traveler_name?: string;
    departure: FlightLocation;
    arrival: FlightLocation;
    airline: Airline;
    duration: string;
    refundable: boolean;
    class: FlightClass;
    fareCode?: string;
}
export type FlightClass = 'Economy Class' | 'Premium Economy' | 'Business Class' | 'First Class';
export interface FlightSegment {
    airlineCode: string;
    airlineName: string;
    flightNumber: string;
    logoUrl: string;
    origin: {
        code: string;
        city: string;
        terminal: string;
        airportName: string;
        time: string;
    };
    destination: {
        code: string;
        city: string;
        terminal: string;
        airportName: string;
        time: string;
    };
    date: string;
    duration: string;
    isRefundable: boolean;
    isInPolicy: boolean;
    baggage: {
        cabin: boolean;
        checkIn: boolean;
    };
}
