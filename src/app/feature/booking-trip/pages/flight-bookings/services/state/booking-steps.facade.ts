import { Injectable, inject, computed } from '@angular/core';
import { BookingStepsState, BookingStep } from './booking-steps.state';
@Injectable({
    providedIn: 'root'
})
export class BookingStepsFacade {
    private readonly state = inject(BookingStepsState);
    readonly currentStep = this.state.currentStep.asReadonly();
    readonly completedSteps = this.state.completedSteps.asReadonly();
    readonly steps = computed((): Array<{
        step: BookingStep;
        label: string;
        route: string;
        completed: boolean;
        active: boolean;
    }> => {
        const current = this.currentStep();
        const completed = this.completedSteps();
        return [
            {
                step: BookingStep.TRIP_DETAILS,
                label: 'FLIGHT_BOOKING.STEPS.TRIP_DETAILS',
                route: 'overview',
                completed: completed.has(BookingStep.TRIP_DETAILS),
                active: current === BookingStep.TRIP_DETAILS
            },
            {
                step: BookingStep.SEATS,
                label: 'FLIGHT_BOOKING.STEPS.SEATS',
                route: 'seats',
                completed: completed.has(BookingStep.SEATS),
                active: current === BookingStep.SEATS
            },
            {
                step: BookingStep.CONFIRMATION,
                label: 'FLIGHT_BOOKING.STEPS.CONFIRMATION',
                route: 'confirmation',
                completed: completed.has(BookingStep.CONFIRMATION),
                active: current === BookingStep.CONFIRMATION
            },
            {
                step: BookingStep.PAYMENT,
                label: 'FLIGHT_BOOKING.STEPS.PAYMENT',
                route: 'payment',
                completed: completed.has(BookingStep.PAYMENT),
                active: current === BookingStep.PAYMENT
            }
        ];
    });
    readonly canProceedToNext = computed(() => {
        const current = this.currentStep();
        return this.state.canProceedToStep(current + 1);
    });
    setCurrentStep(step: BookingStep): void {
        if (this.state.canProceedToStep(step)) {
            this.state.setCurrentStep(step);
        }
    }
    markStepCompleted(step: BookingStep): void {
        this.state.markStepCompleted(step);
    }
    proceedToNextStep(): boolean {
        const current = this.currentStep();
        if (current < BookingStep.PAYMENT) {
            this.state.markStepCompleted(current);
            this.state.setCurrentStep(current + 1);
            return true;
        }
        return false;
    }
    goToStep(step: BookingStep): boolean {
        if (this.state.canProceedToStep(step)) {
            this.state.setCurrentStep(step);
            return true;
        }
        return false;
    }
    reset(): void {
        this.state.reset();
    }
}
