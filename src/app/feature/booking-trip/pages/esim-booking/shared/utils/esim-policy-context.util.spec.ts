import { ESIM_DEFAULT_PER_PAGE, buildEsimPolicyContextParams } from './esim-policy-context.util';

describe('buildEsimPolicyContextParams', () => {
  it('builds the shared plans query payload with defaults', () => {
    expect(
      buildEsimPolicyContextParams({
        bookingFor: 'business',
        travelers: [{ traveler_type: 'user', traveler_id: 1050 }],
        destinationId: 1,
      }),
    ).toEqual({
      booking_for: 'business',
      travelers: [{ traveler_type: 'user', traveler_id: 1050 }],
      traveler_id: 1050,
      destination_id: 1,
      per_page: ESIM_DEFAULT_PER_PAGE,
    });
  });

  it('omits invalid destination and empty travelers', () => {
    expect(
      buildEsimPolicyContextParams({
        bookingFor: 'personal',
        travelers: [],
        destinationId: 0,
        perPage: 25,
      }),
    ).toEqual({
      booking_for: 'personal',
      per_page: 25,
    });
  });
});
