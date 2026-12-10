import { EmailTemplate } from '../models/email-template.model';

export const MOCK_EMAIL_TEMPLATES: EmailTemplate[] = [
  {
    id: 1,
    no: 1,
    title: 'Alma Travel: Registration',
    subject: 'Alma Travel: Welcome to Alma Travel!',
    body: '',
  },
  {
    id: 2,
    no: 2,
    title: 'Alma Travel: Forgot Password Email',
    subject: 'Alma Travel: Forgot Password Email',
    body: '',
  },
  {
    id: 3,
    no: 3,
    title: 'Alma Travel: OTP Verification',
    subject: 'Alma Travel: Your OTP Verification Code for Alma Travel',
    body: '',
  },
];
