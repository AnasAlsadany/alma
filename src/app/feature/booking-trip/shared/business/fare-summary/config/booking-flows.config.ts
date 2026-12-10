import { BookingFlowConfig, StepConfig } from '../models/booking-flow.model';

const CONTINUE_BTN_CONFIG = {
  text: 'FLIGHT_BOOKING.FARE_SUMMARY_OGB.CONTINUE',
  action: 'continue' as const,
  variant: 'primary' as const,
  customClass: 'book-btn'
};

const BOOK_NOW_BTN_CONFIG = {
  text: 'FLIGHT_BOOKING.FARE_SUMMARY_OGB.BOOK_NOW',
  action: 'book' as const,
  variant: 'primary' as const,
  customClass: 'book-btn'
};

const SUBMIT_APPROVAL_BTN_CONFIG = {
  text: 'FLIGHT_BOOKING.FARE_SUMMARY_OGB.SUBMIT_FOR_APPROVAL',
  action: 'submit_approval' as const,
  variant: 'secondary' as const,
  customClass: 'approval-btn mt-2'
};

const PROCESSING_HOLD_BTN_CONFIG = {
  text: 'FLIGHT_BOOKING.FARE_SUMMARY_OGB.PROCESSING_HOLD',
  action: 'processing_hold' as const,
  variant: 'secondary' as const,
  customClass: 'hold-btn mt-2'
};

const CONTINUE_CHECKOUT_BTN_CONFIG = {
  text: 'CONTINUE_TO_CHECKOUT',
  action: 'continue' as const,
  variant: 'primary' as const,
  customClass: 'book-btn'
};
// ESIM-specific button configs
const ESIM_CONTINUE_CHECKOUT_BTN_CONFIG = {
  text: 'ESIM_BOOKING.CONTINUE_TO_CHECKOUT',
  action: 'continue' as const,
  variant: 'primary' as const,
  customClass: 'book-btn'
};

const ESIM_PROCESSING_HOLD_BTN_CONFIG = {
  text: 'ESIM_BOOKING.PROCESSING_HOLD',
  action: 'processing_hold' as const,
  variant: 'secondary' as const,
  customClass: 'hold-btn mt-2'
};

const ESIM_BOOK_NOW_BTN_CONFIG = {
  text: 'ESIM_BOOKING.BOOK_NOW',
  action: 'book' as const,
  variant: 'primary' as const,
  customClass: 'book-btn'
};

// --- CAB FLOW ---
export const CAB_BOOKING_FLOW: BookingFlowConfig = {
  steps: {
    3: {
      primary: CONTINUE_CHECKOUT_BTN_CONFIG,
      secondary: PROCESSING_HOLD_BTN_CONFIG,
    },
    4: {
      primary: BOOK_NOW_BTN_CONFIG,
      secondary: SUBMIT_APPROVAL_BTN_CONFIG,
      showGiftCard: true,
    },
  },
  defaultStep: {
    primary: CONTINUE_BTN_CONFIG,
  },
};

// --- DEFAULT FLOW (Flight, Hotel, Cab) ---
export const DEFAULT_BOOKING_FLOW: BookingFlowConfig = {
  steps: {
    4: {
      primary: BOOK_NOW_BTN_CONFIG,
      secondary: SUBMIT_APPROVAL_BTN_CONFIG,
      showGiftCard: true
    }
  },
  defaultStep: {
    primary: CONTINUE_BTN_CONFIG
  }
};

// --- FLIGHT FLOW (step 1 overview, 2 seats, 3 confirmation, 4 payment) ---
export const FLIGHT_BOOKING_FLOW: BookingFlowConfig = {
  steps: {
    3: {
      primary: CONTINUE_CHECKOUT_BTN_CONFIG,
      secondary: PROCESSING_HOLD_BTN_CONFIG
    },
    4: {
      primary: BOOK_NOW_BTN_CONFIG,
      secondary: SUBMIT_APPROVAL_BTN_CONFIG,
      showGiftCard: true
    }
  },
  defaultStep: {
    primary: CONTINUE_BTN_CONFIG
  }
};

// --- CRUISE FLOW ---
export const CRUISE_BOOKING_FLOW: BookingFlowConfig = {
  steps: {
    1: { primary: CONTINUE_BTN_CONFIG },
    2: { primary: CONTINUE_BTN_CONFIG },
    3: {
      primary: CONTINUE_BTN_CONFIG
    },
    4: { primary: CONTINUE_BTN_CONFIG },
    5: {
      primary: CONTINUE_CHECKOUT_BTN_CONFIG,
      secondary: PROCESSING_HOLD_BTN_CONFIG
    },
    6: {
      primary: BOOK_NOW_BTN_CONFIG,
      secondary: SUBMIT_APPROVAL_BTN_CONFIG,
      showGiftCard: true
    }
  },
  defaultStep: {
    primary: CONTINUE_BTN_CONFIG
  }
};
export const VISA_BOOKING_FLOW: BookingFlowConfig = {
  steps: {
    5: {
      primary: CONTINUE_CHECKOUT_BTN_CONFIG,
      secondary: PROCESSING_HOLD_BTN_CONFIG
    },
    6: {
      primary: BOOK_NOW_BTN_CONFIG,
      secondary: SUBMIT_APPROVAL_BTN_CONFIG,
      showGiftCard: true
    }
  },
  defaultStep: {
    primary: CONTINUE_BTN_CONFIG
  }
};

// --- HOTEL FLOW ---
export const HOTEL_BOOKING_FLOW: BookingFlowConfig = {
  steps: {
    3: {
      primary: CONTINUE_CHECKOUT_BTN_CONFIG,
      secondary: PROCESSING_HOLD_BTN_CONFIG
    },
    4: {
      primary: BOOK_NOW_BTN_CONFIG,
      secondary: SUBMIT_APPROVAL_BTN_CONFIG,
      showGiftCard: true
    }
  },
  defaultStep: {
    primary: CONTINUE_BTN_CONFIG
  }
};

// --- INSURANCE FLOW ---
export const INSURANCE_BOOKING_FLOW: BookingFlowConfig = {
  steps: {
    1: {
      primary: CONTINUE_BTN_CONFIG,
    },
    3: {
      primary: CONTINUE_CHECKOUT_BTN_CONFIG,
      secondary: PROCESSING_HOLD_BTN_CONFIG,
    },
    4: {
      primary: BOOK_NOW_BTN_CONFIG,
      secondary: SUBMIT_APPROVAL_BTN_CONFIG,
      showGiftCard: true,
    },
  },
  defaultStep: {
    primary: CONTINUE_BTN_CONFIG,
  },
};

// --- EXCURSION FLOW ---
export const EXCURSION_BOOKING_FLOW: BookingFlowConfig = {
  steps: {
    3: {
      primary: CONTINUE_CHECKOUT_BTN_CONFIG,
      secondary: PROCESSING_HOLD_BTN_CONFIG
    },
    4: {
      primary: BOOK_NOW_BTN_CONFIG,
      secondary: SUBMIT_APPROVAL_BTN_CONFIG,
      showGiftCard: true
    }
  },
  defaultStep: {
    primary: CONTINUE_BTN_CONFIG
  }
};
export const HOLIDAY_BOOKING_FLOW: BookingFlowConfig = {
  steps: {
    3: {
      primary: CONTINUE_CHECKOUT_BTN_CONFIG,
      secondary: PROCESSING_HOLD_BTN_CONFIG,

    },
    4: {
      primary: BOOK_NOW_BTN_CONFIG,
      secondary: SUBMIT_APPROVAL_BTN_CONFIG,
      showGiftCard: true,
    },
  },
  defaultStep: {
    primary: CONTINUE_BTN_CONFIG,
  },

};
// --- MOVIE FLOW (1: seat/meal, 3: complete, 4: review/payment) ---
export const MOVIE_BOOKING_FLOW: BookingFlowConfig = {
  steps: {
    1: {
      primary: CONTINUE_BTN_CONFIG,
      showGiftCard: true,
    },
    3: {
      primary: CONTINUE_CHECKOUT_BTN_CONFIG,
      secondary: PROCESSING_HOLD_BTN_CONFIG,
    },
    4: {
      primary: BOOK_NOW_BTN_CONFIG,
      secondary: SUBMIT_APPROVAL_BTN_CONFIG,
      showGiftCard: true,
    },
  },
  defaultStep: {
    primary: CONTINUE_BTN_CONFIG,
  },
};



// --- ESIM FLOW ---
export const ESIM_BOOKING_FLOW: BookingFlowConfig = {
  steps: {
    1: { primary: CONTINUE_BTN_CONFIG },
    2: {
      primary: ESIM_CONTINUE_CHECKOUT_BTN_CONFIG,
      secondary: ESIM_PROCESSING_HOLD_BTN_CONFIG
    },
    3: {
      primary: ESIM_BOOK_NOW_BTN_CONFIG,
      secondary: SUBMIT_APPROVAL_BTN_CONFIG,
      showGiftCard: true
    }
  },
  defaultStep: {
    primary: CONTINUE_BTN_CONFIG
  }
};

// --- train FLOW ---
export const TRAIN_BOOKING_FLOW: BookingFlowConfig = {
  steps: {
    3: {
      primary: CONTINUE_CHECKOUT_BTN_CONFIG,
      secondary: PROCESSING_HOLD_BTN_CONFIG,
    },
    4: {
      primary: BOOK_NOW_BTN_CONFIG,
      secondary: SUBMIT_APPROVAL_BTN_CONFIG,
      showGiftCard: true,
    },
  },
  defaultStep: {
    primary: CONTINUE_BTN_CONFIG,
  },
};
