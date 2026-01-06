import { Component, OnInit } from '@angular/core';
import { TranslateModule } from '@ngx-translate/core';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule, FormArray } from '@angular/forms';
import { CustomBtnComponent } from "../../../../shared/components/button/custom-btn/custom-btn.component";
import { PageHeadComponent } from "../../../../shared/components/page-head/page-head.component";
import { InputTextComponent } from "../../../../shared/components/inputs/input-text/input-text.component";
import { SelectInputComponent, SelectOption } from "../../../../shared/components/inputs/select-input/select-input.component";
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';

@Component({
  selector: 'app-add-cost-center',
  imports: [TranslateModule, CommonModule, ReactiveFormsModule, CustomBtnComponent, PageHeadComponent, InputTextComponent, SelectInputComponent],
  templateUrl: './add-cost-center.component.html',
  styleUrl: './add-cost-center.component.css'
})
export class AddCostCenterComponent implements OnInit {

  addCostCenterForm: FormGroup;
  costCenterHeadsArray: FormGroup[] = [];

  // Options for select components
  originOptions: SelectOption[] = [
    { value: 'JED', label: 'JED' },
    { value: 'RUH', label: 'RUH' },
    { value: 'SHA', label: 'SHA' },
    { value: 'TAL', label: 'TAL' },
    { value: 'KAR', label: 'KAR' },
    { value: 'DXB', label: 'DXB' },
    { value: 'DOH', label: 'DOH' },
    { value: 'IST', label: 'IST' },
    { value: 'FRA', label: 'FRA' },
    { value: 'LHR', label: 'LHR' },
    { value: 'CDG', label: 'CDG' }
  ];

  destinationOptions: SelectOption[] = [
    { value: 'RUH', label: 'RUH' },
    { value: 'SHA', label: 'SHA' },
    { value: 'JED', label: 'JED' },
    { value: 'KAR', label: 'KAR' },
    { value: 'DXB', label: 'DXB' },
    { value: 'DOH', label: 'DOH' },
    { value: 'IST', label: 'IST' },
    { value: 'FRA', label: 'FRA' },
    { value: 'LHR', label: 'LHR' },
    { value: 'CDG', label: 'CDG' },
    { value: 'TAL', label: 'TAL' }
  ];

  bookingTypeOptions: SelectOption[] = [
    { value: 'flight_hotel', label: 'Flight + Hotel' },
    { value: 'flight_only', label: 'Flight Only' },
    { value: 'hotel_only', label: 'Hotel Only' },
    { value: 'car_rental', label: 'Car Rental' }
  ];

  bookedByOptions: SelectOption[] = [
    { value: 'self', label: 'Self' },
    { value: 'team', label: 'Team' },
    { value: 'department', label: 'Department' },
    { value: 'company', label: 'Company' }
  ];

  constructor(private fb: FormBuilder, private router: Router) {
    this.addCostCenterForm = this.fb.group({
      costCenterId: ['', [Validators.required]],
      invoiceProfile: ['', [Validators.required]],
      costCenterName: ['', [Validators.required]],
      costCenterBudget: ['', [Validators.required, Validators.min(0)]],
      origin: ['', [Validators.required]],
      destination: ['', [Validators.required]],
      bookingType: ['', [Validators.required]],
      employee: ['', [Validators.required]],
      bookedBy: ['', [Validators.required]],
      amount: ['', [Validators.required, Validators.min(0)]]
    });
  }

  ngOnInit() {
    // Initialize with one cost center head
    this.addCostCenterHead();
  }

  get hasCostCenterHeads(): boolean {
    return this.costCenterHeadsArray.length > 0;
  }

  addCostCenterHead(): void {
    const costCenterHeadForm = this.fb.group({
      email: ['', [Validators.required, Validators.email]]
    });
    this.costCenterHeadsArray.push(costCenterHeadForm);
  }

  removeCostCenterHead(index: number): void {
    if (this.costCenterHeadsArray.length > 1) {
      this.costCenterHeadsArray.splice(index, 1);
    }
  }

  onFormCancel(): void {
    this.addCostCenterForm.reset();
    // Clear all cost center heads and add one default
    this.costCenterHeadsArray = [];
    this.addCostCenterHead();
    this.router.navigate(['/corporate/cost-center']);
  }

  onFormSubmit(): void {
    if (this.addCostCenterForm.valid && this.areCostCenterHeadsValid()) {
      const formData = {
        ...this.addCostCenterForm.value,
        costCenterHeads: this.costCenterHeadsArray.map(form => form.value)
      };
      // Handle form submission logic here
    }
  }

  private areCostCenterHeadsValid(): boolean {
    return this.costCenterHeadsArray.every(form => form.valid);
  }
}
