import { EsimCountry, EsimPlan, SupportedCountryItem } from '../models/esim-plan.model';

const flagUrl = (code: string): string =>
  `https://flagcdn.com/w80/${code.toLowerCase()}.png`;

const supportedCountriesSample: SupportedCountryItem[] = [
  { name: 'Albania', image: flagUrl('al') },
  { name: 'Austria', image: flagUrl('at') },
  { name: 'Andorra', image: flagUrl('ad') },
  { name: 'Belgium', image: flagUrl('be') },
  { name: 'France', image: flagUrl('fr') },
  { name: 'United Kingdom', image: flagUrl('gb') }
];

export const MOCK_COUNTRIES: EsimCountry[] = [
  { code: 'AL', name: 'Albania',       image: flagUrl('al'), minPrice: 4500, region: 'Local' },
  { code: 'AX', name: 'Aland Islands', image: flagUrl('ax'), minPrice: 4500, region: 'Local' },
  { code: 'BY', name: 'Belarus',       image: flagUrl('by'), minPrice: 4500, region: 'Local' },
  { code: 'IN', name: 'India',         image: flagUrl('in'), minPrice: 4500, region: 'Local' },
  { code: 'BJ', name: 'Benin',         image: flagUrl('bj'), minPrice: 4500, region: 'Local' },
  { code: 'BZ', name: 'Belize',        image: flagUrl('bz'), minPrice: 4500, region: 'Local' },
  { code: 'BE', name: 'Belgium',       image: flagUrl('be'), minPrice: 4500, region: 'Local' },
  { code: 'DZ', name: 'Algeria-',      image: flagUrl('dz'), minPrice: 4500, region: 'Local' },
  { code: 'AD', name: 'Andorra',       image: flagUrl('ad'), minPrice: 4500, region: 'Local' },
  { code: 'KW', name: 'Kuwait',        image: flagUrl('kw'), minPrice: 4500, region: 'Local' },
  { code: 'AU', name: 'Australia',     image: flagUrl('au'), minPrice: 4500, region: 'Local' },
  { code: 'JP', name: 'Japan',         image: flagUrl('jp'), minPrice: 4500, region: 'Local' },
  { code: 'AT', name: 'Austria',       image: flagUrl('at'), minPrice: 4500, region: 'Local' },
  { code: 'BS', name: 'Bahamas',       image: flagUrl('bs'), minPrice: 4500, region: 'Local' },
  { code: 'BD', name: 'Bangladesh',    image: flagUrl('bd'), minPrice: 4500, region: 'Local' },
  { code: 'FR', name: 'France',        image: flagUrl('fr'), minPrice: 4500, region: 'Local' },
];

export const MOCK_PLANS: EsimPlan[] = [
  {
    id: '1',
    country: { code: 'FR', name: 'France', image: flagUrl('fr'), minPrice: 4500, region: 'Local' },
    provider: 'Liberation Mobile',
    coverage: '146 Countries',
    supportedCountries: supportedCountriesSample,
    data: '20GB Data only',
    validity: '30 Days',
    price: 602,
    currency: 'SAR',
    isRecommended: true,
    isInPolicy: true,
    isRefundable: true,
    type: 'Local',
    callsIncluded: false
  },
  {
    id: '2',
    country: { code: 'FR', name: 'France', image: flagUrl('fr'), minPrice: 4500, region: 'Local' },
    provider: 'Liberation Mobile',
    coverage: '146 Countries',
    supportedCountries: supportedCountriesSample,
    data: '12GB Data + Calls',
    validity: '30 Days',
    price: 400,
    currency: 'SAR',
    isRecommended: false,
    isInPolicy: false,
    isRefundable: false,
    type: 'Local',
    callsIncluded: true
  },
  {
    id: '3',
    country: { code: 'FR', name: 'France', image: flagUrl('fr'), minPrice: 4500, region: 'Local' },
    provider: 'Liberation Mobile',
    coverage: '146 Countries',
    supportedCountries: supportedCountriesSample,
    data: '10GB Data only',
    validity: '30 Days',
    price: 200,
    currency: 'SAR',
    isRecommended: false,
    isInPolicy: true,
    isRefundable: true,
    type: 'Local',
    callsIncluded: false
  },
  {
    id: '4',
    country: { code: 'FR', name: 'France', image: flagUrl('fr'), minPrice: 4500, region: 'Local' },
    provider: 'Liberation Mobile',
    coverage: '146 Countries',
    supportedCountries: supportedCountriesSample,
    data: '5GB Data only',
    validity: '30 Days',
    price: 150,
    currency: 'SAR',
    isRecommended: false,
    isInPolicy: true,
    isRefundable: true,
    type: 'Local',
    callsIncluded: false
  }
];
