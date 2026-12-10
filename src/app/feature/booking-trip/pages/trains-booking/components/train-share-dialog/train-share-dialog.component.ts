import { Component, Input, Output, EventEmitter, OnInit } from '@angular/core';
import { CustomBtnComponent } from '../../../../../../shared/components/button/custom-btn/custom-btn.component';
import { TranslateModule } from '@ngx-translate/core';
import { TranslateService } from '@ngx-translate/core';

@Component({
  selector: 'app-train-share-dialog',
  standalone: true,
  imports: [CustomBtnComponent, TranslateModule],
  templateUrl: './train-share-dialog.component.html',
  styleUrls: ['./train-share-dialog.component.css']
})
export class TrainShareDialogComponent implements OnInit {
  constructor(private translate: TranslateService) {}
  @Input() train?: any;
  @Output() closeDialog = new EventEmitter<void>();
  @Output() openShareItinerar = new EventEmitter<void>();

  copyItinerary(): void {
    // basic copy: stringify a minimal itinerary
    const payload = `${this.train?.operator ?? ''} ${this.train?.price ? this.train.currency + ' ' + this.train.price : ''}`;
    try {
      navigator.clipboard?.writeText(payload);
    } catch {
      // Clipboard API may be unavailable in some environments.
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
