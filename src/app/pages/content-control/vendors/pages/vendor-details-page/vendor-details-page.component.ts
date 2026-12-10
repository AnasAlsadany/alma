import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  inject,
  signal,
  OnInit,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { TranslateModule } from '@ngx-translate/core';
import { catchError, finalize } from 'rxjs';
import { ErrorHandlerService } from 'core/services/error-handler.service';
import { ContentControlApiService } from '../../../services/content-control-api.service';
import type { VendorServiceDetails } from '../../../models/content-control.models';
import { mapVendorServiceApiItemToDetails } from '../../../utils/vendor-service.mapper';
import { CustomBtnComponent } from 'shared/components/button/custom-btn/custom-btn.component';

@Component({
  selector: 'app-vendor-details-page',
  standalone: true,
  imports: [CommonModule, RouterModule, TranslateModule, CustomBtnComponent],
  templateUrl: './vendor-details-page.component.html',
  styleUrl: './vendor-details-page.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class VendorDetailsPageComponent implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly destroyRef = inject(DestroyRef);
  private readonly contentControlApi = inject(ContentControlApiService);
  private readonly errorHandler = inject(ErrorHandlerService);

  readonly vendorService = signal<VendorServiceDetails | null>(null);
  readonly loading = signal(false);
  readonly id = signal<string>('');

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id') ?? '';
    this.id.set(id);
    this.loadVendorService(id);
  }

  private loadVendorService(id: string): void {
    if (!id) return;

    this.loading.set(true);

    this.contentControlApi
      .getVendorServiceById(id)
      .pipe(
        takeUntilDestroyed(this.destroyRef),
        catchError((error) => this.errorHandler.handleError(error, 'vendor-service-details', false)),
        finalize(() => this.loading.set(false)),
      )
      .subscribe((response) => {
        if (!response?.data) {
          this.vendorService.set(null);
          return;
        }

        this.vendorService.set(mapVendorServiceApiItemToDetails(response.data));
      });
  }

  onEdit(): void {
    this.router.navigate(['edit'], { relativeTo: this.route });
  }

  onBack(): void {
    this.router.navigate(['..'], { relativeTo: this.route });
  }
}
