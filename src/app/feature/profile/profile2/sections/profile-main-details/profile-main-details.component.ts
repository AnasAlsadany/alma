import { Component, Input, Output, EventEmitter, ChangeDetectionStrategy, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TranslateModule } from '@ngx-translate/core';
import { ProfileData, FamilyMember } from '../../interfaces/profile.interface';

@Component({
  selector: 'app-profile-main-details',
  standalone: true,
  imports: [CommonModule, TranslateModule],
  templateUrl: './profile-main-details.component.html',
  styleUrl: './profile-main-details.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class ProfileMainDetailsComponent {
  @Input() userProfile: any;
  @Input() profileData: ProfileData | null = null;

  @Output() editSection = new EventEmitter<string>();
  @Output() editIdentity = new EventEmitter<void>();
  @Output() editIqama = new EventEmitter<number | undefined>();
  @Output() deleteFamilyMember = new EventEmitter<number>();
  @Output() editFamilyMember = new EventEmitter<number>();

  formatDate(date: string | Date | null): string {
    if (!date) return '';

    let dateObj: Date;
    if (typeof date === 'string') {
      dateObj = new Date(date);
    } else {
      dateObj = date;
    }

    if (isNaN(dateObj.getTime())) {
      return '';
    }

    const day = String(dateObj.getDate()).padStart(2, '0');
    const month = String(dateObj.getMonth() + 1).padStart(2, '0');
    const year = dateObj.getFullYear();
    return `${day}/${month}/${year}`;
  }

  // Identity checks as getters (better for standard Inputs)
  get hasPassportData(): boolean {
    return !!(
      this.userProfile?.profile?.passport_name ||
      this.userProfile?.profile?.passport_number
    );
  }

  get hasNationalData(): boolean {
    return !!(
      this.userProfile?.profile?.national_name ||
      this.userProfile?.profile?.national_number
    );
  }

  get hasIqamaData(): boolean {
    return !!(
      this.userProfile?.profile?.iqama_name ||
      this.userProfile?.profile?.iqama_number
    );
  }

  // Formatted dates as getters
  get formattedDateOfBirth(): string {
    return this.formatDate(this.userProfile?.profile?.date_of_birth) || 'N/A';
  }

  get formattedIssueDate(): string {
    return this.formatDate(this.userProfile?.profile?.issue_date) || 'N/A';
  }

  get formattedPassportExpiryDate(): string {
    return this.formatDate(this.userProfile?.profile?.passport_expiry_date) || 'N/A';
  }

  get formattedNationalIssueDate(): string {
    return this.formatDate(this.userProfile?.profile?.national_issue_date) || 'N/A';
  }

  get formattedNationalExpiryDate(): string {
    return this.formatDate(this.userProfile?.profile?.national_expiry_date) || 'N/A';
  }

  get formattedIqamaIssueDate(): string {
    return this.formatDate(this.userProfile?.profile?.iqama_issue_date) || 'N/A';
  }

  get formattedIqamaExpiryDate(): string {
    return this.formatDate(this.userProfile?.profile?.iqama_expiry_date) || 'N/A';
  }

  trackByFamilyMember(index: number, item: FamilyMember): any {
    return item.id || index;
  }
}
