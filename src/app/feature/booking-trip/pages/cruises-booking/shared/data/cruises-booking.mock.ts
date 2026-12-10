export const CRUISES_BOOKING_MOCK = {
  cruises: [
    {
      id: 1,
      name: '7-Night Western Mediterranean Cruise',
      ship: 'Icon of the Seas',
      nights: 7,
      tripType: 'round_trip',
      roundTripLocation: 'Barcelona, Spain',
      visitingPorts: ['Palma de Mallorca', 'Marseille', 'La Spezia', 'Rome', 'Naples'],
      image: 'assets/FakeImage/hotel1.svg', // Reusing hotel images for now as requested
      images: ['assets/FakeImage/hotel1.svg', 'assets/FakeImage/hotel2.svg', 'assets/FakeImage/hotel3.svg'],
      price: 4430,
      currency: 'SAR',
      starRating: 4.5,
      userRating: 8.8,
      taxIncluded: true,
      hasCorporateFare: true,
      isRecommended: true
    },
    {
      id: 2,
      name: '5-Night Caribbean Getaway',
      ship: 'Wonder of the Seas',
      nights: 5,
      tripType: 'one_way',
      roundTripLocation: 'Miami, Florida',
      visitingPorts: ['Nassau', 'CocoCay', 'Cozumel'],
      image: 'assets/FakeImage/hotel2.svg',
      images: ['assets/FakeImage/hotel2.svg', 'assets/FakeImage/hotel4.svg'],
      price: 2850,
      currency: 'SAR',
      starRating: 5.0,
      userRating: 9.2,
      taxIncluded: true,
      hasCorporateFare: false,
      isRecommended: false
    },
    {
      id: 3,
      name: '10-Night Alaska Glaciers',
      ship: 'Radiance of the Seas',
      nights: 10,
      tripType: 'round_trip',
      roundTripLocation: 'Vancouver, Canada',
      visitingPorts: ['Juneau', 'Skagway', 'Sitka', 'Victoria'],
      image: 'assets/FakeImage/hotel5.svg',
      images: [],
      price: 6200,
      currency: 'SAR',
      starRating: 4.7,
      userRating: 9.0,
      taxIncluded: true,
      hasCorporateFare: true,
      isRecommended: false
    }
  ]
};
