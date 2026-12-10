export type BookingAction = 'continue' | 'book' | 'submit_approval' | 'processing_hold';
export type ButtonVariant = 'primary' | 'secondary' | 'danger' | 'success' | 'active' | 'custom';
export type BookingType = 'flight' | 'hotel' | 'cab' | 'cruise' | 'train' | 'esim' | 'visa' | 'movie' | 'excursion' | 'holiday' | 'insurance' | 'default';

export interface ButtonConfig {
  text: string;
  action: BookingAction;
  variant: ButtonVariant;
  customClass?: string;
}

export interface StepConfig {
  primary: ButtonConfig;
  secondary?: ButtonConfig;
  showGiftCard?: boolean;
}

export interface BookingFlowConfig {
  steps: Record<number, StepConfig>;
  defaultStep?: StepConfig; // Fallback for undefined steps
}
