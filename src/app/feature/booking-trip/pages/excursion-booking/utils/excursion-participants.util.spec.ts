import {
  formatParticipants,
  parseAdults,
  parseParticipants,
} from './excursion-participants.util';

describe('excursion-participants.util', () => {
  describe('parseParticipants', () => {
    it('defaults to 1 adult when value is empty', () => {
      expect(parseParticipants('')).toEqual({
        adults: 1,
        children: 0,
        infants: 0,
      });
      expect(parseParticipants(null)).toEqual({
        adults: 1,
        children: 0,
        infants: 0,
      });
      expect(parseParticipants(undefined)).toEqual({
        adults: 1,
        children: 0,
        infants: 0,
      });
    });

    it('parses adults, children, and seniors (mapped to infants)', () => {
      expect(parseParticipants('2 Adults, 1 Child, 3 Seniors')).toEqual({
        adults: 2,
        children: 1,
        infants: 3,
      });
    });

    it('maps singular Senior to infants for API payload field', () => {
      expect(parseParticipants('1 Adult, 1 Senior')).toEqual({
        adults: 1,
        children: 0,
        infants: 1,
      });
    });

    it('still accepts Infant wording for backward compatibility', () => {
      expect(parseParticipants('1 Adult, 2 Infants')).toEqual({
        adults: 1,
        children: 0,
        infants: 2,
      });
    });

    it('clamps adults to 1..20 and children/infants to max bounds', () => {
      expect(parseParticipants('99 Adults, 50 Children, 50 Seniors')).toEqual({
        adults: 20,
        children: 10,
        infants: 10,
      });
    });

    it('falls back to the first number when Adult label is missing', () => {
      expect(parseParticipants('4 travelers')).toEqual({
        adults: 4,
        children: 0,
        infants: 0,
      });
    });
  });

  describe('parseAdults', () => {
    it('returns only the adults count', () => {
      expect(parseAdults('3 Adults, 2 Children, 1 Senior')).toBe(3);
    });
  });

  describe('formatParticipants', () => {
    it('formats adults only by default', () => {
      expect(formatParticipants(1)).toBe('1 Adult');
      expect(formatParticipants(2)).toBe('2 Adults');
    });

    it('appends children when > 0', () => {
      expect(formatParticipants(1, 1)).toBe('1 Adult, 1 Child');
      expect(formatParticipants(2, 3)).toBe('2 Adults, 3 Children');
    });

    it('formats infants count as Senior/Seniors for UI', () => {
      expect(formatParticipants(1, 0, 1)).toBe('1 Adult, 1 Senior');
      expect(formatParticipants(1, 1, 2)).toBe('1 Adult, 1 Child, 2 Seniors');
    });

    it('round-trips Senior UI label through parseParticipants into infants', () => {
      const formatted = formatParticipants(2, 1, 1);
      expect(formatted).toBe('2 Adults, 1 Child, 1 Senior');
      expect(parseParticipants(formatted)).toEqual({
        adults: 2,
        children: 1,
        infants: 1,
      });
    });
  });
});
