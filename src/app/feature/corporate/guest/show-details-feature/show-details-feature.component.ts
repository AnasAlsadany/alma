import { CommonModule } from '@angular/common';
import { Component, Input, Output, EventEmitter, ChangeDetectionStrategy } from '@angular/core';
import { TranslateModule } from '@ngx-translate/core';

@Component({
  selector: 'app-show-details-feature',
  imports: [CommonModule, TranslateModule],
  templateUrl: './show-details-feature.component.html',
  styleUrl: './show-details-feature.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
  standalone: true,
})
export class ShowDetailsFeatureComponent {

  @Input() isVisible: boolean = false;
  @Input() guestData?: any;
  @Output() close = new EventEmitter<void>();

  closeModal(): void {
    this.close.emit();
  }

  getFullName(): string {
    if (!this.guestData) return 'N/A';

    const { title, firstName, middleName, lastName } = this.guestData;
    const nameParts = [title, firstName, middleName, lastName].filter(part => part && part.trim());
    return nameParts.join(' ') || 'N/A';
  }

  formatDate(dateString: string): string {
    if (!dateString) return 'N/A';

    try {
      const date = new Date(dateString);
      return date.toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric'
      });
    } catch (error) {
      return dateString;
    }
  }

}
