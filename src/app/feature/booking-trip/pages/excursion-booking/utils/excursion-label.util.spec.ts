import { toLabel, toSearchLabel } from './excursion-label.util';

describe('excursion-label.util', () => {
  const cases: Array<{ name: string; input: unknown; expected: string }> = [
    { name: 'null', input: null, expected: '' },
    { name: 'undefined', input: undefined, expected: '' },
    { name: 'empty string', input: '', expected: '' },
    { name: 'whitespace', input: '   ', expected: '' },
    { name: 'Arabic text', input: '  الرياض  ', expected: 'الرياض' },
    { name: 'English text', input: ' Adventure ', expected: 'Adventure' },
    {
      name: 'mixed language object',
      input: { name: 'Desert / صحراء' },
      expected: 'Desert / صحراء',
    },
    { name: 'number', input: 42, expected: '42' },
    { name: 'boolean', input: true, expected: 'true' },
    {
      name: 'object with label',
      input: { label: 'Guided' },
      expected: 'Guided',
    },
    {
      name: 'nested array first truthy',
      input: ['', { title: 'First' }, 'Second'],
      expected: 'First',
    },
    {
      name: 'empty object fallback',
      input: {},
      expected: '',
    },
    {
      name: 'self-referential nested ignored via !== value',
      input: (() => {
        const obj: Record<string, unknown> = {};
        obj['name'] = obj;
        return obj;
      })(),
      expected: '',
    },
  ];

  for (const testCase of cases) {
    it(`toLabel handles ${testCase.name}`, () => {
      expect(toLabel(testCase.input)).toBe(testCase.expected);
    });

    it(`toSearchLabel matches toLabel for ${testCase.name}`, () => {
      expect(toSearchLabel(testCase.input)).toBe(toLabel(testCase.input));
    });
  }

  it('toSearchLabel is the same function reference as toLabel', () => {
    expect(toSearchLabel).toBe(toLabel);
  });
});
