import { CommonModule } from '@angular/common';
import { Component, OnInit, ChangeDetectionStrategy, signal, OnDestroy } from '@angular/core';
import { Subject, takeUntil } from 'rxjs';
import { CorporateService, CorporateGuest } from '../corporate.service';
import {
  CustomTableComponent,
  TableAction,
  TableColumn,
  TableConfig,
} from '../../../shared/components/tables/custom-table/custom-table.component';
import { Router } from '@angular/router';
import {
  AddGuestComponent,
  GuestData,
} from '../guest/add-guest/add-guest.component';
import { EditGuestComponent } from '../guest/edit-guest/edit-guest.component';
import { ShowDetailsFeatureComponent } from '../guest/show-details-feature/show-details-feature.component';

@Component({
  selector: 'app-guest-corporate',
  imports: [
    CommonModule,
    CustomTableComponent,
    AddGuestComponent,
    EditGuestComponent,
    ShowDetailsFeatureComponent,
  ],
  templateUrl: './guest-corporate.component.html',
  styleUrl: './guest-corporate.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
  standalone: true,
})
export class GuestCorporateComponent implements OnInit, OnDestroy {
  private destroy$ = new Subject<void>();

  guests = signal<CorporateGuest[]>([]);
  selectedGuests = signal<Set<any>>(new Set());
  loading = signal<boolean>(false);
  showAddGuestModal = signal<boolean>(false);
  showEditGuestModal = signal<boolean>(false);
  selectedGuestForEdit = signal<CorporateGuest | null>(null);
  showDetailsModal = signal<boolean>(false);
  selectedGuestForDetails = signal<CorporateGuest | null>(null);

  columns: TableColumn[] = [
    { key: 'fullName', label: 'NAME', sortable: true, filterable: true },
    { key: 'email', label: 'EMAIL', sortable: true, filterable: true },
    {
      key: 'mobileNumber',
      label: 'MOBILE_NUMBER',
      sortable: true,
      filterable: true,
    },
    { key: 'country', label: 'COUNTRY', sortable: true, filterable: true },
  ];
  actions: TableAction[] = [
    { label: '', icon: 'edit', action: (row: any) => this.editRow(row) },
    { label: '', icon: 'view', action: (row: any) => this.viewRow(row) },
  ];
  config: TableConfig = {
    title: 'MENU.CORPORATE.GUEST_MANAGEMENT',
    showSearch: true,
    showBulkActions: false,
    showPagination: true,
    showPageSizeSelector: true,
    showRowSelection: true,
    showColumnFilters: true,
  };

  // External filter control - set to true to use external filters
  useExternalFilters: boolean = false;
  externalFilters = [
    {
      key: 'country',
      label: 'COUNTRY',
      options: [
        { label: 'MENU.CORPORATE.ALL_COUNTRIES', value: '' },
        { label: 'SAUDI_ARABIA', value: 'Saudi Arabia' },
        { label: 'UAE', value: 'UAE' },
        { label: 'KUWAIT', value: 'Kuwait' },
        { label: 'QATAR', value: 'Qatar' },
      ],
    },
    {
      key: 'nationality',
      label: 'NATIONALITY',
      options: [
        { label: 'MENU.CORPORATE.ALL_NATIONALITIES', value: '' },
        { label: 'SAUDI', value: 'Saudi' },
        { label: 'PAKISTANI', value: 'Pakistani' },
        { label: 'INDIAN', value: 'Indian' },
        { label: 'EGYPTIAN', value: 'Egyptian' },
      ],
    },
    {
      key: 'paymentMethod',
      label: 'PAYMENT_METHOD',
      options: [
        { label: 'MENU.CORPORATE.ALL_METHODS', value: '' },
        { label: 'CREDIT_CARD', value: 'Credit Card' },
        { label: 'BANK_TRANSFER', value: 'Bank Transfer' },
        { label: 'CASH', value: 'Cash' },
      ],
    },
  ];

  externalFilterValues: { [key: string]: any } = {};

  constructor(
    private corporateService: CorporateService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.loadGuests();
  }

  editRow(row: any): void {
    this.selectedGuestForEdit.set(row);
    this.showEditGuestModal.set(true);
  }

  viewRow(row: any): void {
    this.selectedGuestForDetails.set(row);
    this.showDetailsModal.set(true);
  }

  deleteRow(row: any): void {
    // Handle delete action
  }

  onRowClick(row: any): void {
    this.router.navigate(['/corporate/employee', row.id]);
  }

  onRowSelect(rows: any[]): void {
    this.selectedGuests.set(new Set(rows));
  }

  onPageChange(page: any): void {
    // Handle page change
  }

  onSortChange(sort: any): void {
    // Handle sort change
  }

  onFilterChange(filter: any): void {
    // Handle filter change
  }

  onBulkAction(action: any): void {
    // Handle bulk action
  }

  downloadSelectedGuests(): void {
    // Get selected guests from the table
    const selectedGuests = this.getSelectedGuests();

    if (selectedGuests.length === 0) {
      alert('Please select guests to download');
      return;
    }

    // Create CSV content
    const csvContent = this.createGuestCSVContent(selectedGuests);

    // Create and trigger download
    this.triggerDownload(csvContent, 'guests.csv');
  }

  downloadAllGuests(): void {
    // Download all guests
    const csvContent = this.createGuestCSVContent(this.guests());
    this.triggerDownload(csvContent, 'all_guests.csv');
  }

  triggerFileUpload(): void {
    document.getElementById('guestUpload')?.click();
  }

  onFileSelected(event: any): void {
    const file = event.target.files[0];
    if (file && file.type === 'text/csv') {
      this.uploadGuestsFromCSV(file);
    } else {
      alert('Please select a valid CSV file');
    }
  }

  uploadGuestsFromCSV(file: File): void {
    const reader = new FileReader();
    reader.onload = (e) => {
      const csv = e.target?.result as string;
      const guests = this.parseCSVToGuests(csv);

      if (guests.length > 0) {
        // Add guests to the service
        guests.forEach((guest) => {
          this.corporateService.addGuest(guest);
        });

        // Reload the guest list
        this.loadGuests();

        alert(`Successfully uploaded ${guests.length} guests`);
      } else {
        alert('No valid guest data found in CSV file');
      }
    };
    reader.readAsText(file);
  }

  parseCSVToGuests(csv: string): CorporateGuest[] {
    const lines = csv.split('\n');
    const headers = lines[0].split(',').map((h) => h.trim());
    const guests: CorporateGuest[] = [];

    for (let i = 1; i < lines.length; i++) {
      const line = lines[i].trim();
      if (line) {
        const values = line.split(',').map((v) => v.trim());
        const guest: CorporateGuest = {
          id: this.generateGuestId(),
          title: values[1] || '',
          firstName: values[2] || '',
          middleName: values[3] || '',
          lastName: values[4] || '',
          mobileNumber: values[5] || '',
          email: values[6] || '',
          country: values[7] || '',
          nationality: values[8] || '',
          expiryDate: values[9] || '',
          paymentMethod: values[10] || '',
          serviceRules: values[11] || '',
        };
        guests.push(guest);
      }
    }

    return guests;
  }

  generateGuestId(): number {
    return Math.floor(Math.random() * 10000) + 1000;
  }

  getSelectedGuests(): any[] {
    return Array.from(this.selectedGuests());
  }

  createGuestCSVContent(guests: any[]): string {
    const headers = [
      'ID',
      'Title',
      'First Name',
      'Middle Name',
      'Last Name',
      'Mobile Number',
      'Email',
      'Country',
      'Nationality',
      'Expiry Date',
      'Payment Method',
      'Service Rules',
    ];
    const csvRows = [headers.join(',')];

    guests.forEach((guest) => {
      const row = [
        guest.id,
        `"${guest.title}"`,
        `"${guest.firstName}"`,
        `"${guest.middleName}"`,
        `"${guest.lastName}"`,
        guest.mobileNumber,
        guest.email,
        `"${guest.country}"`,
        `"${guest.nationality}"`,
        guest.expiryDate,
        `"${guest.paymentMethod}"`,
        `"${guest.serviceRules}"`,
      ];
      csvRows.push(row.join(','));
    });

    return csvRows.join('\n');
  }

  triggerDownload(content: string, filename: string): void {
    const blob = new Blob([content], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');

    if (link.download !== undefined) {
      const url = URL.createObjectURL(blob);
      link.setAttribute('href', url);
      link.setAttribute('download', filename);
      link.style.visibility = 'hidden';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    }
  }

  loadGuests(): void {
    this.loading.set(true);
    this.corporateService.getGuests()
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (guests) => {
          // Transform guests to include fullName
          this.guests.set(guests.map((guest) => ({
            ...guest,
            fullName: this.getFullName(guest),
          })));
          this.loading.set(false);
        },
        error: () => {
          this.loading.set(false);
        },
      });
  }

  getFullName(guest: CorporateGuest): string {
    return `${guest.title} ${guest.firstName} ${guest.lastName}`.trim();
  }

  // Modal methods
  openAddGuestModal(): void {
    this.showAddGuestModal.set(true);
  }

  closeAddGuestModal(): void {
    this.showAddGuestModal.set(false);
  }

  onGuestSave(guestData: GuestData): void {
    // Convert GuestData to CorporateGuest format
    const newGuest: CorporateGuest = {
      id: Date.now(), // Simple ID generation
      title: guestData.title,
      firstName: guestData.firstName,
      middleName: guestData.middleName,
      lastName: guestData.lastName,
      mobileNumber: guestData.mobileNumber,
      email: guestData.email,
      country: guestData.country,
      nationality: guestData.nationality,
      expiryDate:
        guestData.expiryDate instanceof Date
          ? guestData.expiryDate.toISOString()
          : guestData.expiryDate,
      paymentMethod: guestData.paymentMethod,
      serviceRules: guestData.serviceRules,
    };

    // Add to guests array
    this.guests.update(guests => [...guests, newGuest]);

    // Close modal
    this.closeAddGuestModal();
  }

  // Edit Guest Modal methods
  closeEditGuestModal(): void {
    this.showEditGuestModal.set(false);
    this.selectedGuestForEdit.set(null);
  }

  onGuestUpdate(guestData: GuestData): void {
    const selectedGuest = this.selectedGuestForEdit();
    if (selectedGuest) {
      // Find the guest in the array and update it
      const currentGuests = this.guests();
      const guestIndex = currentGuests.findIndex(
        (guest) => guest.id === selectedGuest.id
      );

      if (guestIndex !== -1) {
        // Update the guest with new data
        const updatedGuest = {
          ...currentGuests[guestIndex],
          title: guestData.title,
          firstName: guestData.firstName,
          middleName: guestData.middleName,
          lastName: guestData.lastName,
          mobileNumber: guestData.mobileNumber,
          email: guestData.email,
          country: guestData.country,
          nationality: guestData.nationality,
          expiryDate:
            guestData.expiryDate instanceof Date
              ? guestData.expiryDate.toISOString()
              : guestData.expiryDate,
          paymentMethod: guestData.paymentMethod,
          serviceRules: guestData.serviceRules,
        };

        // Add fullName property for display
        (updatedGuest as any).fullName = this.getFullName(updatedGuest);

        const updatedGuests = [...currentGuests];
        updatedGuests[guestIndex] = updatedGuest;
        this.guests.set(updatedGuests);
      }
    }

    // Close modal
    this.closeEditGuestModal();
  }

  closeDetailsModal(): void {
    this.showDetailsModal.set(false);
    this.selectedGuestForDetails.set(null);
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  onGuestDetails(guestData: any): void {
    this.selectedGuestForDetails.set(guestData);
    this.showDetailsModal.set(true);
  }
}
