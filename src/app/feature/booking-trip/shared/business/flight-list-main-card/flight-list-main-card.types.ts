/**
 * Types for FlightListMainCardComponent
 * Pure UI component types
 */

export interface MainFlightData {
  airline: string;
  airlineCode: string;
  departureTime: string;
  arrivalTime: string;
  departureCode: string;
  arrivalCode: string;
  duration: string;
  stops: string;
  price: number;
  category: string;
  currency: string;
  seatsLeft: number;
}

export interface FlightOptionView {
  id: string;
  departureTime: string;
  arrivalTime: string;
  flightNumber: string;
  duration: string;
  seatsLeft: number;
  labels: string[];
  isSelected?: boolean;
}

