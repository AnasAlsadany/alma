



export type IFlightTab = 
  | 'Flight Information' 
  | 'Fare Rule' 
  | 'Upgrade' 
  | 'Cancellation' 
  | 'Date Change';



  /** Airline information */
export interface Airline {
  name: string;
  code: string;        // e.g. "SV | 1096"
  craft: string;       // e.g. "Craft: 321"
  logo: string;        // asset or CDN url
}

/** Airport / location info */
export interface FlightLocation {
  time: string;        // "11:40"
  airport: string;     // "Jeddah"
  code: string;        // "JED"
  terminal: string;    // "Terminal 1"
  city: string;        // "Jeddah"
  airportName: string; // "King Abdulaziz Int'l"
}

/** Main flight entity */
export interface IFlight {
  date: Date;

  traveler_name?: string;
  departure: FlightLocation;
  arrival: FlightLocation;

  airline: Airline;

  duration: string;    // "11:40 - 15:25"
  refundable: boolean;

  class: FlightClass;  // safer than string
  fareCode?: string;   // "V"
}

/** Allowed cabin classes */
export type FlightClass =
  | 'Economy Class'
  | 'Premium Economy'
  | 'Business Class'
  | 'First Class';


  



  //  Flight interface in trip details card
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