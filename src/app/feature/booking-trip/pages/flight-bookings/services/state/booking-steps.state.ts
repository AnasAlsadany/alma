import { Injectable, signal } from '@angular/core';
export enum BookingStep {
    TRIP_DETAILS = 1,
    SEATS = 2,
    CONFIRMATION = 3,
    PAYMENT = 4
}
export interface StepInfo {
    step: BookingStep;
    label: string;
    route: string;
    completed: boolean;
    active: boolean;
}
@Injectable({
    providedIn: 'root'
})
export class BookingStepsState {
    readonly currentStep = signal<BookingStep>(BookingStep.TRIP_DETAILS);
    readonly completedSteps = signal<Set<BookingStep>>(new Set());
    setCurrentStep(step: BookingStep): void {
        this.currentStep.set(step);
    }
    markStepCompleted(step: BookingStep): void {
        this.completedSteps.update(completed => {
            const updated = new Set(completed);
            updated.add(step);
            return updated;
        });
    }
    markStepIncomplete(step: BookingStep): void {
        this.completedSteps.update(completed => {
            const updated = new Set(completed);
            updated.delete(step);
            return updated;
        });
    }
    isStepCompleted(step: BookingStep): boolean {
        return this.completedSteps().has(step);
    }
    canProceedToStep(step: BookingStep): boolean {
        for (let i = BookingStep.TRIP_DETAILS; i < step; i++) {
            if (!this.completedSteps().has(i)) {
                return false;
            }
        }
        return true;
    }
    reset(): void {
        this.currentStep.set(BookingStep.TRIP_DETAILS);
        this.completedSteps.set(new Set());
    }
}
