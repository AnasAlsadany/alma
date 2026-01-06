export interface Passport {
    title?: string;
    firstName: string;
    middleName: string;
    lastName: string;
    gender?: string;
    passportNumber: string;
    issuingCountry: string;
    dateOfIssue: string;
    dateOfExpiration: string;
    dateOfBirth: string;
    nationality: string;
    countryOfResidence: string;
    emailAddress: string;
    countryCode: string;
    mobileNumber: string;
    confirmation: boolean;
    identity?: string;
    // Identity fields
    passport_name?: string;
    passport_number?: string;
    passport_expiry_date?: string;
    issue_date?: string;
    national_name?: string;
    national_number?: string;
    national_expiry_date?: string;
    national_issue_date?: string;
    iqama_name?: string;
    iqama_number?: string;
    iqama_expiry_date?: string;
    iqama_issue_date?: string;
    saudi_national?: boolean;
}

export interface Iqama {
    title?: string;
    firstName: string;
    middleName: string;
    lastName: string;
    gender?: string;
    passportNumber: string;
    issuingCountry: string;
    dateOfIssue: string;
    dateOfExpiration: string;
    dateOfBirth: string;
    nationality: string;
    countryOfResidence: string;
    emailAddress: string;
    countryCode: string;
    mobileNumber: string;
    confirmation: boolean;
    identity?: string;
    // Identity fields
    passport_name?: string;
    passport_number?: string;
    passport_expiry_date?: string;
    issue_date?: string;
    national_name?: string;
    national_number?: string;
    national_expiry_date?: string;
    national_issue_date?: string;
    iqama_name?: string;
    iqama_number?: string;
    iqama_expiry_date?: string;
    iqama_issue_date?: string;
    saudi_national?: boolean;
}

export interface Basic {
    completionPercentage: number;
    gender: string;
    dateOfBirth: string;
    role: string;
    title: string;
    firstName: string;
    middleName: string;
    lastName: string;
}

export interface FamilyMember {
    id?: string;
    basic: Basic;
    passport?: Passport;
    iqama?: Iqama;
    relationship: string;
}

export interface Preferences {
    seatPreferences: string;
    meal: string;
    frequentFlyerNumber: string;
    frequentFlyerAirlines: string;
    travelAlerts: boolean;
    allBillingEntities: boolean;
}

export interface secrite {
    email: string;
    password: string;
    mobileNumber: string;
}

export interface ProfileData {
    logoUrl?: string;
    logoFile?: File;
    basic: Basic;
    passports: Passport[];
    iqamas: Iqama[];
    preferences: Preferences;
    secrite: secrite;
    familyMembers: FamilyMember[];
}
