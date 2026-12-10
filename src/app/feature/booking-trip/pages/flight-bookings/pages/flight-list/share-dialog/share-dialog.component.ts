import { Component, Input, Output, EventEmitter, OnInit, inject } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import { CustomBtnComponent } from '../../../../../../../shared/components/button/custom-btn/custom-btn.component';
import { TranslateModule } from '@ngx-translate/core';
import { TranslateService } from '@ngx-translate/core';
import { Flight } from '../../../services/models/flight-search.model';
import { FlightsSearchFacade } from '../../../services/state/flights-search.facade';
@Component({
    selector: 'app-share-dialog',
    standalone: true,
    imports: [CommonModule, DatePipe, CustomBtnComponent, TranslateModule],
    templateUrl: './share-dialog.component.html',
    styleUrls: ['./share-dialog.component.css']
})
export class ShareDialogComponent implements OnInit {
    private readonly translate = inject(TranslateService);
    private readonly searchFacade = inject(FlightsSearchFacade);
    @Input()
    flight?: Flight;
    @Output()
    closeDialog = new EventEmitter<void>();
    @Output()
    openShareItinerar = new EventEmitter<string>();
    copyItinerary(): void {
        if (!this.flight)
            return;
        const payload = `${this.flight.airline.name} ${this.flight.currency} ${this.flight.price}`;
        try {
            navigator.clipboard?.writeText(payload);
        }
        catch (e) {
        }
    }
    shareItinerary(): void {
        if (this.flight?.id) {
            this.openShareItinerar.emit(this.flight.id.toString());
        }
    }
    close(): void {
        this.closeDialog.emit();
    }
    formatDuration(minutes: number): string {
        const hours = Math.floor(minutes / 60);
        const mins = minutes % 60;
        if (hours > 0 && mins > 0) {
            return `${hours} h ${mins} m`;
        }
        else if (hours > 0) {
            return `${hours} h`;
        }
        else {
            return `${mins} m`;
        }
    }
    ngOnInit(): void {
        try {
            this.translate.reloadLang(this.translate.currentLang).subscribe({
                next: () => { },
                error: () => { }
            });
        }
        catch (e) {
        }
    }
}
