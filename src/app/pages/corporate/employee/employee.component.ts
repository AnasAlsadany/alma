import { ChangeDetectionStrategy, Component, OnDestroy, OnInit } from '@angular/core';
import { PageHeadComponent } from "../../../shared/components/page-head/page-head.component";
import { TranslateModule } from '@ngx-translate/core';
import { Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { CustomBtnComponent } from "../../../shared/components/button/custom-btn/custom-btn.component";
import { CorporateService, CorporateProfile } from '../../../feature/corporate/corporate.service';
import { EmployeeSelectionService } from '../../../feature/corporate/employee-selection.service';
import { Subscription } from 'rxjs';
import { CommonModule } from '@angular/common';
import { AddGuestComponent, GuestData } from '../../../feature/corporate/guest/add-guest/add-guest.component';

@Component({
  selector: 'app-employee',
  imports: [RouterOutlet, PageHeadComponent,CommonModule ,  TranslateModule, CustomBtnComponent , RouterLinkActive , RouterLink, AddGuestComponent],
  templateUrl: './employee.component.html',
  styleUrls: ['./employee.component.css' , '../corporate.component.css'],
  changeDetection: ChangeDetectionStrategy.Default,
})
export class EmployeeComponent implements OnInit, OnDestroy {
  activeVariant: string = "'primary'";
  selectedEmployees: Set<any> = new Set();
  private selectionSubscription?: Subscription;
  showUploadSection: boolean = false;
  showInviteGuest: boolean = false;
  showAddGuestModal: boolean = false;
  constructor(
    private router: Router,
    private corporateService: CorporateService,
    private employeeSelectionService: EmployeeSelectionService
  ) {}

  ngOnInit(): void {
    this.selectionSubscription = this.employeeSelectionService.selectedEmployees$.subscribe(
      selectedEmployees => {
        this.selectedEmployees = selectedEmployees;
      }
    );

    // Check if we're in employee route to show upload section
    this.checkRoute();

    // Listen to route changes
    this.router.events.subscribe(() => {
      this.checkRoute();
    });
  }

    checkRoute(): void {
      const currentUrl = this.router.url;
      this.showUploadSection = currentUrl.includes('/employee') && !currentUrl.includes('/guest');
      this.showInviteGuest = currentUrl.includes('/guest') ;
    }

  ngOnDestroy(): void {
    if (this.selectionSubscription) {
      this.selectionSubscription.unsubscribe();
    }
  }

  onBack() {
    this.router.navigate(['/corporate/employee']);
  }

  triggerFileUpload(): void {
    document.getElementById('employeeUpload')?.click();
  }

  onFileSelected(event: any): void {
    const file = event.target.files[0];
    if (file && file.type === 'text/csv') {
      this.uploadEmployeesFromCSV(file);
    } else {
      alert('Please select a valid CSV file');
    }
  }

  uploadEmployeesFromCSV(file: File): void {
    const reader = new FileReader();
    reader.onload = (e) => {
      const csv = e.target?.result as string;
      const employees = this.parseCSVToEmployees(csv);

      if (employees.length > 0) {
        employees.forEach(employee => {
          this.corporateService.createCorporate(employee);
        });
        alert(`Successfully uploaded ${employees.length} employees`);
      } else {
        alert('No valid employee data found in CSV file');
      }
    };
    reader.readAsText(file);
  }

  parseCSVToEmployees(csv: string): CorporateProfile[] {
    const lines = csv.split('\n');
    const employees: CorporateProfile[] = [];

    for (let i = 1; i < lines.length; i++) {
      const line = lines[i].trim();
      if (line) {
        const values = line.split(',').map(v => v.trim());
        const employee: CorporateProfile = {
          id: this.generateEmployeeId(),
          name: values[2] || '',
          description: values[3] || '',
          email: values[4] || '',
          phone: values[5] || '',
          address: values[6] || '',
          status: 'active' as 'active' | 'inactive' | 'pending',
          created_at: values[8] || '',
          updated_at: values[9] || '',

        };
        employees.push(employee);
      }
    }
    return employees;
  }

  generateEmployeeId(): number {
    return Math.floor(Math.random() * 10000) + 1000;
  }

  downloadSelectedEmployees(): void {
    if (this.selectedEmployees.size === 0) {
      alert('Please select employees to download');
      return;
    }
    const selectedEmployees = Array.from(this.selectedEmployees);
    const csvContent = this.createCSVContent(selectedEmployees);
    this.triggerDownload(csvContent, 'employees.csv');
  }

  downloadAllEmployees(): void {
    this.corporateService.getAllCorporates().subscribe(employees => {
      const csvContent = this.createCSVContent(employees.data);
      this.triggerDownload(csvContent, 'all_employees.csv');
    });
  }

  createCSVContent(employees: CorporateProfile[]): string {
    const headers = ['ID', 'Employee ID', 'Name', 'Email', 'Billing Entity', 'Cost Center', 'Classification', 'Role', 'Position', 'Status', 'Hire Date'];
    const csvRows = [headers.join(',')];

    employees.forEach(employee => {
      const row = [
        employee.id,
        `"${employee.name}"`,
        employee.email,
          `"${employee.phone}"`,
        `"${employee.address}"`,
        `"${employee.status}"`,
        `"${employee.created_at}"`,
        `"${employee.updated_at}"`,
        employee.status,
        employee.created_at,
        employee.updated_at,
      ];
      csvRows.push(row.join(','));
    });

    return csvRows.join('\n');
  }

  triggerDownload(content: string, filename: string): void {
    const blob = new Blob([content], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', filename);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }

  // Add Guest Modal methods
  openAddGuestModal(): void {
    this.showAddGuestModal = true;
  }

  closeAddGuestModal(): void {
    this.showAddGuestModal = false;
  }

  onGuestSave(guestData: any): void {
    // Add guest to the corporate service
    this.corporateService.addGuest({
      id: Date.now(),
      title: guestData.title,
      firstName: guestData.firstName,
      middleName: guestData.middleName,
      lastName: guestData.lastName,
      mobileNumber: guestData.mobileNumber,
      email: guestData.email,
      country: guestData.country,
      nationality: guestData.nationality,
      expiryDate: guestData.expiryDate instanceof Date ? guestData.expiryDate.toISOString() : guestData.expiryDate,
      paymentMethod: guestData.paymentMethod,
      serviceRules: guestData.serviceRules
    });

    // Close modal
    this.closeAddGuestModal();

  }
}
