export interface TravelerFormValue {
  documentType: 'passport' | 'iqama';
  title: string;
  firstName: string;
  middleName: string;
  lastName: string;
  passportNumber: string;
  passportIssuingCountry: string;
  expirationDate: string;
  issueDate: string;
  dateOfBirth: string;
  nationality: string;
  countryOfResidence: string;
  mobileNumber: string;
  email: string;
  confirmDetails: boolean;
}
