import { Component, Input, OnInit, OnDestroy, inject, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { ActivatedRoute } from '@angular/router';
import { Subscription } from 'rxjs';
import { SosService } from '../sos.service';
import { RaiseSosComponent } from '../raise-sos/raise-sos.component';
import { CustomBtnComponent } from '../../../shared/components/button/custom-btn/custom-btn.component';
import type { SelectOption } from '../../../shared/components/inputs/select-input/select-input.component';

interface SosDetail {
  sosId: number;
  tripId: string;
  travelerName: string;
  corporateName: string;
  mobileNumber: string;
  country: string;
  countryCode: string;
  incident: string;
  date: string;
  dateRaw: string;
  status: 'Pending' | 'In Progress' | 'Resolved';
  priority: 'low' | 'medium' | 'high' | 'critical';
  preferredContactMethod: string;
  corporate: string;
}

@Component({
  selector: 'app-detail-sos',
  standalone: true,
  imports: [
    CommonModule,
    TranslateModule,
    RaiseSosComponent,
    CustomBtnComponent,
  ],
  templateUrl: './detail-sos.component.html',
  styleUrl: './detail-sos.component.css'
})
export class DetailSosComponent implements OnInit, OnDestroy {
  @Input() sosId: number | string | null = null;

  private translate = inject(TranslateService);
  private route = inject(ActivatedRoute);
  private cdr = inject(ChangeDetectorRef);
  private sosService = inject(SosService);
  private routeSubscription?: Subscription;

  sosDetail: SosDetail | null = null;
  loading: boolean = true;
  showEditModal = false;
  savingSosRequest = false;
  editInitialData: Record<string, unknown> | null = null;

  private readonly countryOptions: SelectOption[] = [
    { value: 'SA', label: 'Saudi Arabia' },
    { value: 'AE', label: 'United Arab Emirates' },
    { value: 'EG', label: 'Egypt' },
    { value: 'JO', label: 'Jordan' },
    { value: 'KW', label: 'Kuwait' },
    { value: 'QA', label: 'Qatar' },
    { value: 'BH', label: 'Bahrain' },
    { value: 'OM', label: 'Oman' },
    { value: 'NG', label: 'Nigeria' },
    { value: 'DZ', label: 'Algeria' },
    { value: 'MA', label: 'Morocco' },
    { value: 'TN', label: 'Tunisia' },
    { value: 'LY', label: 'Libya' },
    { value: 'SD', label: 'Sudan' },
    { value: 'TD', label: 'Chad' },
    { value: 'NE', label: 'Niger' },
    { value: 'ML', label: 'Mali' },
  ];

  ngOnInit(): void {
    this.routeSubscription = this.route.paramMap.subscribe(params => {
      const routeId = params.get('id');
      if (routeId) {
        this.sosId = routeId;
        this.loadSosDetail();
      } else if (this.sosId) {
        this.loadSosDetail();
      } else {
        this.loading = false;
      }
    });
  }

  ngOnDestroy(): void {
    this.routeSubscription?.unsubscribe();
  }

  loadSosDetail(): void {
    if (!this.sosId) {
      this.loading = false;
      return;
    }

    this.loading = true;

    this.sosService.getSosById(String(this.sosId)).subscribe({
      next: (response: any) => {
        let apiData: any = null;

        if (response.success && response.data) {
          apiData = response.data;
        } else if (response.id || response.sosId) {
          apiData = response;
        }

        if (apiData) {
          const countryValue = apiData.country || '';
          this.sosDetail = {
            sosId: apiData.id || apiData.sosId || Number(this.sosId),
            tripId: apiData.trip_number || apiData.tripId || '',
            travelerName: apiData.traveler_name || apiData.travelerName || '',
            corporateName: apiData.corporate_name || apiData.corporateName || '',
            mobileNumber: apiData.phone_number || apiData.mobile_number || apiData.mobileNumber || '',
            country: countryValue,
            countryCode: this.resolveCountryCode(countryValue),
            incident: apiData.description || apiData.incident || '',
            date: this.formatDate(apiData.date_of_issue || apiData.created_at || apiData.date || new Date()),
            dateRaw: apiData.date_of_issue || apiData.created_at || apiData.date || '',
            status: this.mapStatus(apiData.status || 'pending'),
            priority: this.mapPriority(apiData.priority || 'low'),
            preferredContactMethod: apiData.preferred_contact_method || 'call',
            corporate: apiData.corporate || apiData.corporate_name || apiData.corporateName || ''
          };
        }

        this.loading = false;
        this.cdr.detectChanges();
      },
      error: () => {
        this.sosDetail = null;
        this.loading = false;
        this.cdr.detectChanges();
      }
    });
  }

  private resolveCountryCode(country: string): string {
    const value = String(country || '').trim();
    if (!value) return '';
    const byCode = this.countryOptions.find(
      (c) => String(c.value).toLowerCase() === value.toLowerCase(),
    );
    if (byCode) return String(byCode.value);
    const byLabel = this.countryOptions.find(
      (c) => String(c.label).toLowerCase() === value.toLowerCase(),
    );
    return byLabel ? String(byLabel.value) : value;
  }

  private mapStatus(status: string): 'Pending' | 'In Progress' | 'Resolved' {
    const statusLower = String(status || '').toLowerCase();
    if (statusLower === 'in progress' || statusLower === 'in_progress') {
      return 'In Progress';
    }
    if (statusLower === 'resolved' || statusLower === 'completed') {
      return 'Resolved';
    }
    return 'Pending';
  }

  private mapPriority(priority: string): 'low' | 'medium' | 'high' | 'critical' {
    const value = String(priority || '').toLowerCase();
    if (value === 'medium' || value === 'high' || value === 'critical') {
      return value;
    }
    return 'low';
  }

  private formatDate(dateString: string): string {
    if (!dateString) return '';
    const date = new Date(dateString);
    return date.toLocaleDateString('en-GB', { day: '2-digit', month: '2-digit', year: 'numeric' });
  }

  getStatusClass(status: string): string {
    switch (status) {
      case 'Pending':
        return 'status-pending';
      case 'In Progress':
        return 'status-in-progress';
      case 'Resolved':
        return 'status-resolved';
      default:
        return '';
    }
  }

  getStatusLabel(status: string): string {
    switch (status) {
      case 'Pending':
        return this.translate.instant('PENDING') || 'Pending';
      case 'In Progress':
        return this.translate.instant('IN_PROGRESS') || 'In Progress';
      case 'Resolved':
        return this.translate.instant('RESOLVED') || 'Resolved';
      default:
        return status;
    }
  }

  getPriorityLabel(priority: string): string {
    switch (this.mapPriority(priority)) {
      case 'medium':
        return this.translate.instant('PRIORITY_MEDIUM') || 'Medium';
      case 'high':
        return this.translate.instant('PRIORITY_HIGH') || 'High';
      case 'critical':
        return this.translate.instant('PRIORITY_CRITICAL') || 'Critical';
      default:
        return this.translate.instant('PRIORITY_LOW') || 'Low';
    }
  }

  getPriorityClass(priority: string): string {
    return `priority-${this.mapPriority(priority)}`;
  }

  openEditModal(): void {
    if (!this.sosDetail) return;
    this.editInitialData = {
      tripId: this.sosDetail.tripId,
      travelerName: this.sosDetail.travelerName,
      corporateName: this.sosDetail.corporateName,
      phoneNumber: this.sosDetail.mobileNumber,
      dateOfIssue: this.sosDetail.dateRaw,
      country: this.sosDetail.countryCode,
      priority: this.sosDetail.priority,
      preferredContactMethod: this.sosDetail.preferredContactMethod,
      incidentDescription: this.sosDetail.incident,
    };
    this.showEditModal = true;
  }

  closeEditModal(): void {
    this.showEditModal = false;
    this.editInitialData = null;
  }

  onSaveSosRequest(formData: any): void {
    if (!this.sosId) return;

    this.savingSosRequest = true;

    const contactMethod = formData.preferredContactMethod;
    let preferredContactMethod = 'call';

    if (contactMethod && typeof contactMethod === 'object') {
      if (contactMethod.call) preferredContactMethod = 'call';
      else if (contactMethod.email) preferredContactMethod = 'email';
      else if (contactMethod.liveChat) preferredContactMethod = 'live_chat';
    } else if (typeof contactMethod === 'string') {
      preferredContactMethod = contactMethod;
    }

    const sosPayload = {
      trip_number: formData.tripId || '',
      traveler_name: formData.travelerName,
      corporate_name: formData.corporateName,
      phone_number: formData.phoneNumber || '',
      date_of_issue: formData.dateOfIssue
        ? new Date(formData.dateOfIssue).toISOString()
        : new Date().toISOString(),
      country: this.countryOptions.find((c) => c.value === formData.country)?.label || formData.country,
      preferred_contact_method: preferredContactMethod,
      description: formData.incidentDescription || 'Emergency Request',
      priority: formData.priority || 'critical',
    };

    this.sosService.updateSos(String(this.sosId), sosPayload).subscribe({
      next: () => {
        this.savingSosRequest = false;
        this.closeEditModal();
        this.loadSosDetail();
      },
      error: () => {
        this.savingSosRequest = false;
      },
    });
  }
}
