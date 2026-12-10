import { Component, input, output, signal, inject, effect, computed } from '@angular/core';
import { TranslateModule } from '@ngx-translate/core';
import { IReviewDetails } from 'flight-booking/services/models/ireview-details';
import { CustomBtnComponent } from "shared/components/button/custom-btn/custom-btn.component";
import { FlightsOptionsService } from '../../../services/api/flights-options.service';
import { DatePipe, CommonModule } from '@angular/common';
import { FlightDetailsFacade } from '../../../services/state/flight-details.facade';
import { FlightDetails } from '../../../services/models/flight-details.model';
import { resolveTravelerCountryLabel } from '../../../../../shared/utils/traveler-details.mapper.util';
@Component({
    selector: 'app-review-details-dialog',
    standalone: true,
    imports: [TranslateModule, CustomBtnComponent, CommonModule],
    templateUrl: './review-details-dialog.component.html',
    styleUrl: './review-details-dialog.component.css'
})
export class ReviewDetailsDialogComponent {
    private readonly flightsOptionsService = inject(FlightsOptionsService);
    private readonly flightDetailsFacade = inject(FlightDetailsFacade);
    private readonly datePipe = new DatePipe('en-US');
    travelerId = input<number | null>(null);
    travelerType = input<'user' | 'family_member'>('user');
    flightDetails = input<FlightDetails | null>(null);
    data = input<IReviewDetails | null>(null);
    reviewData = signal<IReviewDetails>({
        title: '',
        firstName: '',
        middleName: '',
        lastName: '',
        passportNumber: '',
        issuingCountry: '',
        expirationDate: '',
        issueDate: '',
        birthDate: '',
        nationality: '',
        residence: '',
        mobile: '',
        email: ''
    });
    isLoaded = signal(false);
    isLoading = signal(false);
    error = signal<string | null>(null);
    readonly flightSegments = computed(() => {
        const details = this.flightDetails();
        if (!details)
            return [];
        const segments: FlightDetails[] = [details];
        if (details.return_trip_id) {
            const returnFlightDetails = this.flightDetailsFacade.getFlightDetails(details.return_trip_id);
            if (returnFlightDetails) {
                segments.push(returnFlightDetails);
            }
        }
        else if (details.return_flight) {
            segments.push(details.return_flight);
        }
        if (details.child_segment_ids && details.child_segment_ids.length > 0) {
            details.child_segment_ids.forEach((segmentId) => {
                const segmentDetails = this.flightDetailsFacade.getFlightDetails(segmentId);
                if (segmentDetails) {
                    segments.push(segmentDetails);
                }
            });
        }
        else if (details.child_segments) {
            let current: FlightDetails | undefined = details.child_segments;
            while (current) {
                segments.push(current);
                current = current.child_segments;
            }
        }
        return segments;
    });
    readonly isMultiSegment = computed(() => {
        return this.flightSegments().length > 1;
    });
    continue = output<void>();
    closeDialog = output<void>();
    private lastTravelerRequestKey: string | null = null;
    private retriedAlternateTravelerType = false;

    constructor() {
        effect(() => {
            const id = this.travelerId();
            const type = this.travelerType();
            const fallbackData = this.data();
            this.retriedAlternateTravelerType = false;
            if (id != null && id > 0) {
                this.loadTravelerDetails(id, type);
            }
            else if (fallbackData) {
                this.reviewData.set(fallbackData);
                this.isLoaded.set(true);
            }
        });
    }
    private loadTravelerDetails(
        travelerId: number,
        travelerType: 'user' | 'family_member',
        allowTypeFallback = true,
    ): void {
        const requestKey = `${travelerId}:${travelerType}`;
        if (this.lastTravelerRequestKey === requestKey && this.isLoaded()) {
            return;
        }
        if (this.isLoading() && this.lastTravelerRequestKey === requestKey) {
            return;
        }
        this.lastTravelerRequestKey = requestKey;
        this.isLoading.set(true);
        this.error.set(null);
        this.isLoaded.set(false);
        this.flightsOptionsService.getTravelerDetails(travelerId, travelerType).subscribe({
            next: (response) => {
                try {
                    const travelerData = response.data;
                    if (!travelerData) {
                        throw new Error('No traveler data in response');
                    }
                    const profileData = travelerData.travelers[0].data || {};
                    const hasCompleteProfile = travelerData.has_complete_profile === true;
                    const mappedData = this.mapApiResponseToReviewDetails(travelerData, profileData, hasCompleteProfile);
                    this.reviewData.set(mappedData);
                    this.isLoaded.set(true);
                    this.isLoading.set(false);
                }
                catch (error) {
                    this.error.set('Failed to parse traveler data');
                    this.isLoading.set(false);
                }
            },
            error: () => {
                if (
                    allowTypeFallback &&
                    !this.retriedAlternateTravelerType &&
                    travelerType === 'family_member'
                ) {
                    this.retriedAlternateTravelerType = true;
                    this.loadTravelerDetails(travelerId, 'user', false);
                    return;
                }
                this.error.set('Failed to load traveler details');
                this.isLoading.set(false);
            },
        });
    }
    getSegmentRoute(segment: FlightDetails): string {
        const fromCity = segment.from_airport?.city?.name || segment.from_airport?.code || '';
        const toCity = segment.to_airport?.city?.name || segment.to_airport?.code || '';
        return `${fromCity} to ${toCity}`;
    }
    private mapApiResponseToReviewDetails(travelerData: any, profileData: any, hasCompleteProfile: boolean): IReviewDetails {
        const traveler = Array.isArray(travelerData?.travelers) ? travelerData.travelers[0] : null;
        const nameParts = (traveler?.name || travelerData.name || '').trim().split(/\s+/);
        const firstName = nameParts[0] || '';
        const middleName = nameParts.length > 2 ? nameParts.slice(1, -1).join(' ') : (nameParts[1] || '');
        const lastName = nameParts.length > 1 ? nameParts[nameParts.length - 1] : '';
        return {
            title: profileData.title || profileData.salutation || '',
            firstName: profileData.first_name || profileData.firstName || firstName,
            middleName: profileData.middle_name || profileData.middleName || middleName,
            lastName: profileData.last_name || profileData.lastName || lastName,
            passportNumber:
                profileData.passport_number ||
                profileData.passportNumber ||
                profileData.identity_number ||
                profileData.document_number ||
                '',
            issuingCountry: resolveTravelerCountryLabel(
                profileData.identity_issuing_country ||
                    profileData.issuing_country ||
                    profileData.issuingCountry ||
                    profileData.document_issuing_country ||
                    profileData.passport_issuing_country,
            ),
            expirationDate: this.formatDate(
                profileData.expiration_date ||
                    profileData.expirationDate ||
                    profileData.identity_expiry_date ||
                    profileData.document_expiry_date ||
                    profileData.passport_expiry_date,
            ),
            issueDate: this.formatDate(
                profileData.issue_date ||
                    profileData.issueDate ||
                    profileData.identity_issue_date ||
                    profileData.document_issue_date ||
                    profileData.passport_issue_date,
            ),
            birthDate: this.formatDate(profileData.birth_date || profileData.birthDate || profileData.date_of_birth),
            nationality: resolveTravelerCountryLabel(profileData.nationality || profileData.nationality_name),
            residence: resolveTravelerCountryLabel(
                profileData.residence || profileData.country_of_residence,
            ),
            mobile: travelerData.phone || profileData.mobile || profileData.mobile_number || '',
            email: traveler?.email || travelerData.email || profileData.email || '',
        };
    }
    private formatDate(date: string | null | undefined): string {
        if (!date)
            return '';
        try {
            const dateObj = new Date(date);
            if (isNaN(dateObj.getTime()))
                return date;
            return this.datePipe.transform(dateObj, 'dd/MM/yyyy') || date;
        }
        catch {
            return date;
        }
    }
    onEdit() {
        this.closeDialog.emit();
    }
    onConfirm() {
        this.continue.emit();
    }
}
