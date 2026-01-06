import { Component, EventEmitter, OnInit, Output, ViewChild } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { CreateStaffComponent } from '../create-staff/create-staff.component';
import { StaffService } from '../services/staff.service';
import { Staff } from '../../../../config/staff.interface';
import { SnackbarService } from '../../../../shared/components/snackbar/snackbar.service';

@Component({
  selector: 'app-staff-edit-feature',
  standalone: true,
  imports: [CommonModule, CreateStaffComponent],
  templateUrl: './staff-edit-feature.component.html',
  styleUrl: './staff-edit-feature.component.css'
})
export class StaffEditFeatureComponent implements OnInit {
  @ViewChild(CreateStaffComponent) createStaffComponent!: CreateStaffComponent;
  @Output() staffUpdatedName = new EventEmitter<any>();

  staffId: string | null = null;
  staff: Staff | null = null;
  loading = true;
  error: string | null = null;

  constructor(
    private route: ActivatedRoute,
    public router: Router,
    private staffService: StaffService,
    private snackbarService: SnackbarService
  ) {}

  ngOnInit(): void {
    this.staffId = this.route.snapshot.paramMap.get('id');

    if (this.staffId) {
      this.loadStaffData();
    } else {
      this.error = 'No staff ID provided';
      this.loading = false;
    }
  }

  private loadStaffData(): void {
    if (!this.staffId) return;


    this.staffService.getStaffById(this.staffId).subscribe({
      next: (staff) => {
        this.staff = staff;
        this.loading = false;
        this.staffUpdatedName.emit(staff);
      },
      error: (error) => {
        this.snackbarService.error(error.message);
        this.error = `Failed to load staff data: ${error.message}`;
        this.loading = false;
      }
    });
  }

  onStaffUpdated(): void {
    this.router.navigate(['/alma/staff/list']);
  }

  // Getters for the page component to access
  public get isFormValid(): boolean {
    return this.createStaffComponent?.isFormValid ?? false;
  }

  public get isLoading(): boolean {
    return this.createStaffComponent?.loading ?? this.loading;
  }

  public onSubmit(): void {
    if (this.createStaffComponent) {
      this.createStaffComponent.onSubmit();
    }
  }

  public onCancel(): void {
    this.router.navigate(['/alma/staff/list']);
  }
}
