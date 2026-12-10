import { Component, Input, OnChanges, SimpleChanges, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TranslateModule } from '@ngx-translate/core';
import { SelectInputComponent, SelectOption } from '../../../../../shared/components/inputs/select-input/select-input.component';
import { FormGroup, ReactiveFormsModule } from '@angular/forms';
import { CorporateDetailsComponent } from "./corporate-details/corporate-details.component";
import { PaymentTypeComponent } from "./payment-type/payment-type.component";
import { BasicEmployeeDetailsComponent } from "./basic-employee-details/basic-employee-details.component";

@Component({
  selector: 'app-basic-details',
  standalone: true,
  imports: [
    CommonModule,
    TranslateModule,
    ReactiveFormsModule,
    CorporateDetailsComponent,
    PaymentTypeComponent,
    BasicEmployeeDetailsComponent
],
  templateUrl: './basic-details.component.html',
  styleUrls: ['../add-client.component.css'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class BasicDetailsComponent implements OnChanges {

  @Input() form!: FormGroup;
  @Input() submitted: boolean = false;

  ngOnChanges(changes: SimpleChanges): void {
    // Ensure form is properly initialized
    if (changes['form'] && !this.form) {
      // Form validation handled by parent component
    }
  }

}
