import { Component, Input, Output, EventEmitter, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TranslateModule } from '@ngx-translate/core';
import { RouterModule } from '@angular/router';
import { ProfileData } from '../../interfaces/profile.interface';

@Component({
  selector: 'app-profile-sidebar',
  standalone: true,
  imports: [CommonModule, TranslateModule, RouterModule],
  templateUrl: './profile-sidebar.component.html',
  styleUrl: './profile-sidebar.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class ProfileSidebarComponent {
  @Input() userProfile: any;
  @Input() totpEnabled: boolean = false;

  @Output() logout = new EventEmitter<void>();
  @Output() logoSelected = new EventEmitter<any>();

  get defaultProfileImage(): string {
    return '/assets/FakeImage/images.png';
  }

  get profileImageUrl(): string {
    return this.userProfile?.user?.profile_image_url || this.defaultProfileImage;
  }

  get completionPercentage(): number {
    if (!this.userProfile?.profile) return 0;

    const profile = this.userProfile.profile;
    let completedFields = 0;
    const totalFields = 8;

    if (profile.first_name) completedFields++;
    if (profile.last_name) completedFields++;
    if (profile.email) completedFields++;
    if (profile.phone_number) completedFields++;
    if (profile.date_of_birth) completedFields++;
    if (profile.gender) completedFields++;
    if (profile.identity) completedFields++;
    if (profile.nationality) completedFields++;

    return Math.round((completedFields / totalFields) * 100);
  }

  onLogoSelected(event: any) {
    this.logoSelected.emit(event);
  }

  onImageError(event: any) {
    event.target.src = this.defaultProfileImage;
  }
}
