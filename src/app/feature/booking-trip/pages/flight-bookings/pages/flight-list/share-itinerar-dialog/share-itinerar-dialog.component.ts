import { Component, EventEmitter, Input, Output, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { InputTextComponent } from '../../../../../../../shared/components/inputs/input-text/input-text.component';
import { TextareaInputComponent } from '../../../../../../../shared/components/inputs/textarea-input/textarea-input.component';
import { CustomBtnComponent } from '../../../../../../../shared/components/button/custom-btn/custom-btn.component';
import { TranslateModule } from '@ngx-translate/core';
import { FlightsSearchService } from '../../../services/api/flights-search.service';
import { catchError, of } from 'rxjs';
@Component({
    selector: 'app-share-itinerar-dialog',
    standalone: true,
    imports: [CommonModule, ReactiveFormsModule, InputTextComponent, TextareaInputComponent, CustomBtnComponent, TranslateModule],
    templateUrl: './share-itinerar-dialog.component.html',
    styleUrls: ['./share-itinerar-dialog.component.css']
})
export class ShareItinerarDialogComponent {
    private readonly flightsService = inject(FlightsSearchService);
    @Input()
    flightId: number | null = null;
    @Output()
    closeDialog = new EventEmitter<void>();
    readonly isLoading = signal(false);
    readonly error = signal<string | null>(null);
    preferencesForm = new FormBuilder().group({
        toEmails: ['', [Validators.required]],
        message: ['']
    });
    onCancel(): void {
        this.closeDialog.emit();
    }
    onSend(): void {
        if (!this.flightId || this.preferencesForm.invalid) {
            return;
        }
        const toEmailsString = this.preferencesForm.get('toEmails')?.value || '';
        const toEmails = toEmailsString
            .split(',')
            .map(email => email.trim())
            .filter(email => {
            const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
            return email.length > 0 && emailRegex.test(email);
        });
        if (toEmails.length === 0) {
            this.error.set('Please enter at least one valid email address');
            return;
        }
        this.isLoading.set(true);
        this.error.set(null);
        const payload = {
            to_emails: toEmails,
            message: this.preferencesForm.get('message')?.value || 'Check out this flight itinerary!'
        };
        this.flightsService.shareItinerary(this.flightId, payload)
            .pipe(catchError(error => {
            const errorMessage = error?.error?.message || error?.message || 'Failed to share itinerary';
            this.error.set(errorMessage);
            this.isLoading.set(false);
            return of(null);
        }))
            .subscribe(response => {
            this.isLoading.set(false);
            if (response) {
                this.closeDialog.emit();
            }
        });
    }
}
