import { Cruise } from './shared/models/cruise.model';

export const CRUISES_BOOKING_MOCK = {
  cruises: [
    {
      id: 1,
      // No routeName for the first one as per screenshot interpretation, or maybe it's implied
      ship: 'Icon of the Seas',
      nights: 7,
      tripType: 'round_trip',
      roundTripLocation: 'Miami, Florida',
      visitingPorts: ['Miami, Florida', 'Charlotte Amalie, St. Thomas', 'San Juan, Porto Rico, Porto Rico', 'CocoCay, Bahamas'],
      image: 'assets/images/cruise1.jpg',
      price: 291,
      currency: 'SAR',
      starRating: 4.5,
      userRating: 8.8,
      taxIncluded: true,
      hasCorporateFare: true
    },
    {
      id: 2,
      routeName: 'Western Caribbean',
      ship: 'Icon of the Seas',
      nights: 7,
      tripType: 'round_trip',
      roundTripLocation: 'Miami, Florida',
      visitingPorts: ['Miami, Florida', 'Puerto Costa Maya, Mexico', 'Roatan, Honduras', 'Cozumel, Mexico', 'CocoCay, Bahamas'],
      image: 'assets/images/cruise2.jpg',
      price: 300,
      currency: 'SAR',
      starRating: 4.5,
      userRating: 8.8,
      taxIncluded: true
    },
    {
      id: 3,
      routeName: 'Eastern Caribbean',
      ship: 'Icon of the Seas',
      nights: 7,
      tripType: 'round_trip',
      roundTripLocation: 'Miami, Florida',
      visitingPorts: ['Miami, Florida', 'Philipsburg, St. Maarten', 'San Juan, Porto Rico, Porto Rico', 'CocoCay, Bahamas'],
      image: 'assets/images/cruise3.jpg',
      price: 320,
      currency: 'SAR',
      starRating: 4.5,
      userRating: 8.8,
      taxIncluded: true
    },
    {
      id: 4,
      routeName: 'Eastern Caribbean',
      ship: 'Icon of the Seas',
      nights: 7,
      tripType: 'round_trip',
      roundTripLocation: 'Miami, Florida',
      visitingPorts: ['Miami, Florida', 'Charlotte Amalie, St. Thomas', 'San Juan, Porto Rico, Porto Rico', 'CocoCay, Bahamas'],
      image: 'assets/images/cruise4.jpg',
      price: 340,
      currency: 'SAR',
      starRating: 4.5,
      userRating: 8.8,
      taxIncluded: true
    }
  ] as Cruise[]
};
