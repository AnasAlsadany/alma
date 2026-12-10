export interface CustomerSupportContactPersonDto {
  name?: string | null;
  contact_person?: string | null;
  full_name?: string | null;
  phone_number?: string | null;
  mobile_number?: string | null;
  email_id?: string | null;
  email?: string | null;
}

export interface CustomerSupportEscalationDto {
  email_id?: string | null;
  phone_number?: string | null;
  mobile_number?: string | null;
  countries?: unknown[];
}

export interface CustomerSupportTmcDto {
  tmc_name?: string | null;
  tmc_address?: string | null;
  email_id?: string | null;
  mobile_number?: string | null;
  phone_number?: string | null;
  working_days_timings?: string | null;
  contact_persons?: Array<CustomerSupportContactPersonDto | string> | null;
  countries?: unknown[];
  escalation?: CustomerSupportEscalationDto | null;
}

export interface CustomerSupportTmcApiResponse {
  success?: boolean;
  message?: string;
  data?: CustomerSupportTmcDto;
}

export interface CustomerSupportGeneralInfo {
  tmcName: string;
  tmcAddress: string;
  email: string;
  phoneNumber: string;
  mobileNumber: string;
  contactPersons: string[];
  workingDays: string;
}

export interface CustomerSupportEscalationInfo {
  email: string;
  phoneNumber: string;
  mobileNumber: string;
}

function asText(value: unknown): string {
  if (value === null || value === undefined) {
    return '';
  }
  return String(value).trim();
}

function formatContactPerson(person: CustomerSupportContactPersonDto | string): string {
  if (typeof person === 'string') {
    return asText(person);
  }

  const name = asText(person.name ?? person.contact_person ?? person.full_name);
  const phone = asText(person.phone_number ?? person.mobile_number);
  if (name && phone) {
    return `${name}, ${phone}`;
  }
  return name || phone;
}

export function mapCustomerSupportTmc(
  dto: CustomerSupportTmcDto | null | undefined,
): {
  generalInformation: CustomerSupportGeneralInfo;
  escalation: CustomerSupportEscalationInfo;
} {
  const source = dto ?? {};
  const escalationSource = source.escalation ?? {};
  const contactPersons = (source.contact_persons ?? [])
    .map(formatContactPerson)
    .filter(Boolean);

  return {
    generalInformation: {
      tmcName: asText(source.tmc_name),
      tmcAddress: asText(source.tmc_address),
      email: asText(source.email_id),
      phoneNumber: asText(source.phone_number),
      mobileNumber: asText(source.mobile_number),
      contactPersons,
      workingDays: asText(source.working_days_timings),
    },
    escalation: {
      email: asText(escalationSource.email_id),
      phoneNumber: asText(escalationSource.phone_number),
      mobileNumber: asText(escalationSource.mobile_number),
    },
  };
}
