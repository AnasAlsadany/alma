import { Component, Input, Output, EventEmitter, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { CustomBtnComponent } from '../../../../../../../shared/components/button/custom-btn/custom-btn.component';
import { TranslateModule } from '@ngx-translate/core';
import { TranslateService } from '@ngx-translate/core';

@Component({
  selector: 'app-share-dialog',
  standalone: true,
  imports: [CommonModule, CustomBtnComponent,TranslateModule],
  templateUrl: './share-dialog.component.html',
  styleUrls: ['./share-dialog.component.css']
})
export class ShareDialogComponent implements OnInit {
  constructor(private translate: TranslateService) {}
  @Input() flight?: any;
  @Output() closeDialog = new EventEmitter<void>();
  @Output() openShareItinerar = new EventEmitter<void>();

  copyItinerary(): void {
    // basic copy: stringify a minimal itinerary
    const payload = `${this.flight?.airline ?? ''} ${this.flight?.price ? this.flight.currency + ' ' + this.flight.price : ''}`;
    try {
      navigator.clipboard?.writeText(payload);
      console.log('Itinerary copied', payload);
    } catch (e) {
      console.warn('Copy not supported', e);
    }
  }

  shareItinerary(): void {
    // Open the full share-itinerar dialog (handled by parent)
    this.openShareItinerar.emit();
  }

  close(): void {
    this.closeDialog.emit();
  }

  ngOnInit(): void {
    // Ensure the current language file is (re)loaded so newly added keys are available
    try {
      this.translate.reloadLang(this.translate.currentLang).subscribe({
        next: () => {},
        error: () => {}
      });
    } catch (e) {
      // noop
    }
  }
}

