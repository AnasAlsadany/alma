import { Component, EventEmitter, Input, Output, ViewChild, ChangeDetectionStrategy, signal, computed } from '@angular/core';
import { EditPassportComponent } from '../passport/edit-passport.component';
import { FamilyMember } from '../../interfaces/profile.interface';
import { TranslateModule } from '@ngx-translate/core';

@Component({
  selector: 'app-member',
  standalone: true,
  imports: [EditPassportComponent, TranslateModule],
  templateUrl: './member.component.html',
  styleUrl: './member.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MemberComponent {
  @Input() data!: FamilyMember;
  @Output() dataToParent = new EventEmitter<any>();
  @Output() cancelEdit = new EventEmitter<void>();
  @ViewChild(EditPassportComponent) passportForm!: EditPassportComponent;
  isIqama = signal<boolean>(false);

  ngOnInit() {
    if (this.data?.iqama) {
      this.isIqama.set(true);
    }
  }

  fromPassport(data: unknown) {
    this.dataToParent.emit(data);
  }

  updateDetails() {
    this.passportForm.updatePassportDetails();
  }

  cancelAction() {
    this.cancelEdit.emit();
  }

  isUpdateMode = computed(() => {
    return !!(this.data?.basic?.firstName ||
      this.data?.basic?.lastName ||
      this.data?.passport?.passportNumber ||
      this.data?.iqama?.passportNumber);
  });

  combinedPassportDetails = computed(() => {
    const baseData = this.isIqama() ? this.data?.iqama : this.data?.passport;

    if (!baseData) {
      return {};
    }

    return {
      ...baseData,
      title: this.data?.basic?.title || baseData.title || '',
      firstName: this.data?.basic?.firstName || baseData.firstName || '',
      middleName: this.data?.basic?.middleName || baseData.middleName || '',
      lastName: this.data?.basic?.lastName || baseData.lastName || '',
      gender: this.data?.basic?.gender || '',
      dateOfBirth: this.data?.basic?.dateOfBirth || baseData.dateOfBirth || '',
      passport_name: baseData.passport_name || '',
      passport_number: baseData.passport_number || '',
      passport_expiry_date: baseData.passport_expiry_date || '',
      issue_date: baseData.issue_date || '',
      national_name: baseData.national_name || '',
      national_number: baseData.national_number || '',
      national_expiry_date: baseData.national_expiry_date || '',
      national_issue_date: baseData.national_issue_date || '',
      iqama_name: baseData.iqama_name || '',
      iqama_number: baseData.iqama_number || '',
      iqama_expiry_date: baseData.iqama_expiry_date || '',
      iqama_issue_date: baseData.iqama_issue_date || '',
      saudi_national: baseData.saudi_national || false
    };
  });
}