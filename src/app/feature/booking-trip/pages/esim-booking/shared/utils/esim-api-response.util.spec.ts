import { HttpErrorResponse } from '@angular/common/http';
import { requireEsimApiData } from './esim-api-response.util';

describe('requireEsimApiData (EB-012)', () => {
  it('returns nested data for a valid envelope', () => {
    const booking = { id: 42, status: 'confirmed' };
    expect(
      requireEsimApiData({
        success: true,
        message: 'ok',
        data: booking,
      }),
    ).toEqual(booking);
  });

  it('rejects null data', () => {
    expect(() =>
      requireEsimApiData({
        success: true,
        message: 'Missing booking',
        data: null as unknown as { id: number },
      }),
    ).toThrowMatching((error) => error instanceof HttpErrorResponse);
  });

  it('rejects missing data property', () => {
    expect(() =>
      requireEsimApiData({
        success: true,
        message: 'ok',
      } as never),
    ).toThrowMatching((error) => error instanceof HttpErrorResponse);
  });

  it('rejects unexpected response structures', () => {
    expect(() => requireEsimApiData(undefined)).toThrowMatching(
      (error) => error instanceof HttpErrorResponse,
    );
    expect(() => requireEsimApiData(null)).toThrowMatching(
      (error) => error instanceof HttpErrorResponse,
    );
    expect(() => requireEsimApiData('oops' as never)).toThrowMatching(
      (error) => error instanceof HttpErrorResponse,
    );
    expect(() => requireEsimApiData([] as never)).toThrowMatching(
      (error) => error instanceof HttpErrorResponse,
    );
  });

  it('surfaces API message when present on invalid envelopes', () => {
    try {
      requireEsimApiData({
        success: false,
        message: 'Create failed upstream',
        data: null as unknown as { id: number },
      });
      fail('expected throw');
    } catch (error) {
      expect(error).toBeInstanceOf(HttpErrorResponse);
      expect((error as HttpErrorResponse).error.message).toBe(
        'Create failed upstream',
      );
    }
  });
});
