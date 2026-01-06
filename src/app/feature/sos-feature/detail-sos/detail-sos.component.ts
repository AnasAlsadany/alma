import { Component, Input, OnInit, OnDestroy, inject, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { ActivatedRoute, Router } from '@angular/router';
import { Subscription } from 'rxjs';
import { SosService } from '../sos.service';

interface SosDetail {
  sosId: number;
  travelerName: string;
  corporateName: string;
  mobileNumber: string;
  country: string;
  incident: string;
  date: string;
  status: 'Pending' | 'In Progress' | 'Resolved';
  corporate: string;
}

@Component({
  selector: 'app-detail-sos',
  standalone: true,
  imports: [
    CommonModule,
    TranslateModule
  ],
  templateUrl: './detail-sos.component.html',
  styleUrl: './detail-sos.component.css'
})
export class DetailSosComponent implements OnInit, OnDestroy {
  @Input() sosId: number | string | null = null;

  private translate = inject(TranslateService);
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private cdr = inject(ChangeDetectorRef);
  private sosService = inject(SosService);
  private routeSubscription?: Subscription;

  sosDetail: SosDetail | null = null;
  loading: boolean = true; // Start with loading true

  ngOnInit(): void {
    // Get sosId from route params if available, otherwise use @Input
    this.routeSubscription = this.route.paramMap.subscribe(params => {
      const routeId = params.get('id');
      if (routeId) {
        this.sosId = routeId;
        this.loadSosDetail();
      } else if (this.sosId) {
        // Use @Input if provided
        this.loadSosDetail();
      } else {
        console.error('SOS ID is required');
        this.loading = false;
      }
    });
  }

  ngOnDestroy(): void {
    if (this.routeSubscription) {
      this.routeSubscription.unsubscribe();
    }
  }

  loadSosDetail(): void {
    if (!this.sosId) {
      console.error('Cannot load SOS detail: sosId is missing');
      this.loading = false;
      return;
    }

    this.loading = true;

    this.sosService.getSosById(String(this.sosId)).subscribe({
      next: (response: any) => {
        // Handle API response structure
        let apiData: any = null;

        if (response.success && response.data) {
          apiData = response.data;
        } else if (response.id || response.sosId) {
          apiData = response;
        }

        if (apiData) {
          // Map API data to SosDetail interface
          this.sosDetail = {
            sosId: apiData.id || apiData.sosId || Number(this.sosId),
            travelerName: apiData.traveler_name || apiData.travelerName || '',
            corporateName: apiData.corporate_name || apiData.corporateName || '',
            mobileNumber: apiData.mobile_number || apiData.mobileNumber || '',
            country: apiData.country || '',
            incident: apiData.description || apiData.incident || '',
            date: this.formatDate(apiData.date_of_issue || apiData.created_at || apiData.date || new Date()),
            status: this.mapStatus(apiData.priority || apiData.status || 'Pending'),
            corporate: apiData.corporate || apiData.corporate_name || apiData.corporateName || ''
          };
        }

        this.loading = false;
        this.cdr.detectChanges();
      },
      error: (error: any) => {
        console.error('Error loading SOS detail:', error);
        this.sosDetail = null;
        this.loading = false;
        this.cdr.detectChanges();
      }
    });
  }

  private mapStatus(status: string): 'Pending' | 'In Progress' | 'Resolved' {
    const statusLower = status.toLowerCase();
    if (statusLower === 'critical' || statusLower === 'pending') {
      return 'Pending';
    } else if (statusLower === 'in progress' || statusLower === 'in_progress') {
      return 'In Progress';
    } else if (statusLower === 'resolved' || statusLower === 'completed') {
      return 'Resolved';
    }
    return 'Pending';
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

  getBreadcrumbPath(): string {
    return `SOS Request > #${this.sosId || ''}`;
  }

  getBreadcrumbTitle(): string {
    return `#${this.sosId || ''}`;
  }
}
