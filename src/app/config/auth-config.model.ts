export interface ILogin {
  email: string;
  password: string;
}

export interface IUser {
  id: number;
  name: string;
  email: string;
  role: string;
  employee_type?: string | null;
  parent_id?: number | null;
  is_active?: boolean;
  otp?: string | null;
  otp_code?: string | null;
  otp_expires_at?: string | null;
  otp_attempts?: number;
  otp_verified_at?: string | null;
  type?: string | null;
  created_at?: string;
  updated_at?: string;
  token?: string | boolean;
  profile_image_url?: string | null;
  can_be_approver?: boolean;
}

export interface ILoginResponse {
  success: boolean;
  otp_required?: boolean;
  challenge_id?: string;
  message: string;
  user: IUser;
  token?: string | boolean;
  token_type?: string;
  expires_in?: number;
}

export interface IOtpVerification {
  challenge_id: string;
  otp: string;
  email?: string | null;
}

export interface IRegister {
  name: string;
  email: string;
  password: string;
  password_confirmation: string;
  role: string;
  phone_number: string;
}

export interface IRegisterResponse {
  success: boolean;
  message: string;
  otp_required: boolean;
  challenge_id: string;
  user: IUser;
}
