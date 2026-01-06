import { Component, EventEmitter, Input, input, Output, ViewChild, ChangeDetectionStrategy, signal, computed } from '@angular/core';
import { EditPassportComponent } from "../passport/edit-passport.component";
import { Basic, FamilyMember, Iqama, Passport } from '../../interfaces/profile.interface';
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
  @Input() data!: FamilyMember
  @Output() dataToParent = new EventEmitter<any>();
  @Output() cancelEdit = new EventEmitter<void>();
  @ViewChild(EditPassportComponent) passport!: EditPassportComponent;
  @ViewChild(EditPassportComponent) iqama!: EditPassportComponent;
  isIqama = signal<boolean>(false);
  isSaudiNational = signal<boolean>(false);
  // isUpdate=false
  basicData!: Basic
  passportData!: Passport
  iqamaData!: Iqama
  relation!: string


  ngOnInit() {
    if (this.data?.iqama) {
      this.isIqama.set(true);
    }
    // Set initial Saudi National state based on existing data
    if (this.data?.iqama?.nationality === 'Saudi' || this.data?.passport?.nationality === 'Saudi') {
      this.isSaudiNational.set(true);
    }
  }

  toggle(x: number) {
    if (x === 1) {
      // Travel alerts toggle (if needed)
      // this.originalDetails.travelAlerts=!this.originalDetails.travelAlerts
    }
    else if (x === 2) {
      // Saudi National toggle
      this.isSaudiNational.update(v => !v);

      // If toggling to Saudi National, switch to Iqama
      if (this.isSaudiNational()) {
        this.isIqama.set(true);
      }
      // If toggling off Saudi National, switch to Passport
      else {
        this.isIqama.set(false);
      }
    }
  }

  fromBasic(data: Basic) {
    this.basicData = data
  }
  resvRelation(data: string) {
    this.relation = data
  }
  fromPassport(data: Passport) {
    this.passportData = data
    // Since the passport form now includes basic details and relationship, we can emit directly
    // The passport form already contains all the necessary data
    this.dataToParent.emit(data);
  }
  fromIqama(data: Iqama) {
    this.iqamaData = data
    // Since the passport form now includes basic details and relationship, we can emit directly
    // The passport form already contains all the necessary data
    this.dataToParent.emit(data);
  }

  updateDetails() {
    // Since we now have a single comprehensive form, we just need to trigger the passport form update
    // The passport form will emit all the data including basic details and relationship
    if (this.isIqama()) {
      this.iqama.updatePassportDetails()
    }
    else {
      this.passport.updatePassportDetails()
    }
  }
  cancelAction() {
    this.cancelEdit.emit();
  }

  isUpdateMode = computed(() => {
    // Check if this is an update by looking for actual data in the form
    return !!(this.data?.basic?.firstName ||
      this.data?.basic?.lastName ||
      this.data?.passport?.passportNumber ||
      this.data?.iqama?.passportNumber);
  });

  combinedPassportDetails = computed(() => {
    // Get the base data (passport or iqama)
    const baseData = this.isIqama() ? this.data?.iqama : this.data?.passport;

    if (!baseData) {
      return {};
    }

    // Combine basic details with passport/iqama details
    return {
      ...baseData,
      // Ensure basic fields are included
      title: this.data?.basic?.title || baseData.title || '',
      firstName: this.data?.basic?.firstName || baseData.firstName || '',
      middleName: this.data?.basic?.middleName || baseData.middleName || '',
      lastName: this.data?.basic?.lastName || baseData.lastName || '',
      gender: this.data?.basic?.gender || '',
      dateOfBirth: this.data?.basic?.dateOfBirth || baseData.dateOfBirth || '',
      // Explicitly include all identity fields to ensure they're passed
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
