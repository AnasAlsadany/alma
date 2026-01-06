import { Component, OnInit } from '@angular/core';
import { TranslateModule } from '@ngx-translate/core';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule, FormArray } from '@angular/forms';
import { CustomBtnComponent } from "../../../../shared/components/button/custom-btn/custom-btn.component";
import { PageHeadComponent } from "../../../../shared/components/page-head/page-head.component";
import { InputTextComponent } from "../../../../shared/components/inputs/input-text/input-text.component";
import { SelectInputComponent, SelectOption } from "../../../../shared/components/inputs/select-input/select-input.component";
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';

@Component({
  selector: 'app-edit-cost-center',
  imports: [TranslateModule, CommonModule, ReactiveFormsModule, CustomBtnComponent, PageHeadComponent, InputTextComponent, SelectInputComponent],
  templateUrl: './edit-cost-center.component.html',
  styleUrl: './edit-cost-center.component.css'
})
export class EditCostCenterComponent implements OnInit {

  editCostCenterForm: FormGroup;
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

  constructor(private fb: FormBuilder, private route: ActivatedRoute, private router: Router) {
    this.editCostCenterForm = this.fb.group({
      costCenterId: ['CC-101', [Validators.required]],
      invoiceProfile: ['BADAEL', [Validators.required]],
      costCenterName: ['Facility', [Validators.required]],
      costCenterBudget: ['5000', [Validators.required, Validators.min(0)]],
      origin: ['JED', [Validators.required]],
      destination: ['RUH', [Validators.required]],
      bookingType: ['flight_hotel', [Validators.required]],
      employee: ['Sarah Ahmed', [Validators.required]],
      bookedBy: ['self', [Validators.required]],
      amount: ['1701', [Validators.required, Validators.min(0)]]
    });
  }

  ngOnInit() {
    // Load existing cost center data based on route parameter
    const id = this.route.snapshot.paramMap.get('id');
    this.loadCostCenterData(id);

    // Initialize with existing cost center heads
    this.initializeCostCenterHeads();
  }

  get hasCostCenterHeads(): boolean {
    return this.costCenterHeadsArray.length > 0;
  }

  private initializeCostCenterHeads(): void {
    const existingHeads = [
      'Badael.Tumamak@bupa.com.sa',
      'Badael.heena@bupa.com.sa'
    ];

    // Clear any existing controls first
    this.costCenterHeadsArray = [];

    existingHeads.forEach(email => {
      const headForm = this.fb.group({
        email: [email, [Validators.required, Validators.email]]
      });
      this.costCenterHeadsArray.push(headForm);
    });
  }

  private loadCostCenterData(id: string | null) {
    // In a real application, you would fetch the cost center data from the API
    // For now, we'll use the default values set in the form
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
    // Reset form to original values
    this.editCostCenterForm.reset();
    this.costCenterHeadsArray = [];
    this.initializeCostCenterHeads();
    this.router.navigate(['/corporate/cost-center-details', this.route.snapshot.paramMap.get('id')]);
  }

  onFormSubmit(): void {
    if (this.editCostCenterForm.valid && this.areCostCenterHeadsValid()) {
      const formData = {
        ...this.editCostCenterForm.value,
        costCenterHeads: this.costCenterHeadsArray.map(form => form.value)
      };
      // Handle form submission logic here
      // After successful update, navigate back to details page
      this.router.navigate(['/corporate/cost-center-details', this.route.snapshot.paramMap.get('id')]);
    }
  }

  private areCostCenterHeadsValid(): boolean {
    return this.costCenterHeadsArray.every(form => form.valid);
  }
}
``
