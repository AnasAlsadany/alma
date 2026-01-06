import { Component, input, output, signal } from '@angular/core';
import { TranslateModule } from '@ngx-translate/core';
import { IReviewDetails } from 'flight-booking/models/ireview-details';
import { CustomBtnComponent } from "shared/components/button/custom-btn/custom-btn.component";

@Component({
  selector: 'app-review-details-dialog',
  standalone: true,
  imports: [TranslateModule, CustomBtnComponent],
  templateUrl: './review-details-dialog.component.html',
  styleUrl: './review-details-dialog.component.css'
})
export class ReviewDetailsDialogComponent {

 data = input<IReviewDetails>({
  title: 'Mr.',
  firstName: 'Ahmed',
  middleName: 'Abdullah',
  lastName: 'Raisi',
  passportNumber: 'G12345678',
  issuingCountry: 'Saudi Arabia',
  expirationDate: '15/08/2033',
  issueDate: '15/08/2023',
  birthDate: '10/05/1990',
  nationality: 'Saudi Arabian',
  residence: 'Saudi Arabia',
  mobile: '+966 512-345-678',
  email: 'ahmedraisi@badael.co'
});

  isLoaded = signal(true);
  continue = output<void>();
  closeDialog = output<void>();

  onEdit() {
    this.closeDialog.emit();
  }

  onConfirm() {
    this.continue.emit();
  }
}
