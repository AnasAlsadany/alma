import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  OnInit,
  computed,
  inject,
  signal,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { HttpErrorResponse } from '@angular/common/http';
import { ActivatedRoute } from '@angular/router';
import { TranslateModule } from '@ngx-translate/core';
import { EMPTY, catchError, finalize, map, switchMap } from 'rxjs';
import { PageHeadComponent } from 'shared/components/page-head/page-head.component';
import { SnackbarService } from 'shared/components/snackbar/snackbar.service';
import { ActivityLogDetailsView } from '../../models/activity-log.model';
import { ActivityLogService } from '../../services/activity-log.service';

@Component({
  selector: 'app-activity-log-details',
  imports: [PageHeadComponent, TranslateModule],
  templateUrl: './activity-log-details.component.html',
  styleUrl: './activity-log-details.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ActivityLogDetailsComponent implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly destroyRef = inject(DestroyRef);
  private readonly activityLogService = inject(ActivityLogService);
  private readonly snackbar = inject(SnackbarService);

  readonly loading = signal(false);
  readonly details = signal<ActivityLogDetailsView | null>(null);

  readonly pageTitle = computed(() => this.details()?.title ?? '');
  readonly breadcrumbParent = computed(
    () => this.details()?.breadcrumbParent ?? 'Activity Log',
  );
  readonly playbackSteps = computed(
    () => this.details()?.sessionPlayback ?? [],
  );

  readonly activityLogListLink = ['/alma/activity-log'];

  ngOnInit(): void {
    this.route.paramMap
      .pipe(
        map((params) => params.get('id')),
        switchMap((id) => {
          if (!id) {
            this.details.set(null);
            return EMPTY;
          }

          this.loading.set(true);

          return this.activityLogService.getLogById(id).pipe(
            map((data) => this.activityLogService.mapToDetailsView(data)),
            catchError((error: unknown) => {
              this.details.set(null);
              this.snackbar.error(this.getErrorMessage(error));
              return EMPTY;
            }),
            finalize(() => this.loading.set(false)),
          );
        }),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe((details) => this.details.set(details));
  }

  private getErrorMessage(error: unknown): string {
    if (error instanceof HttpErrorResponse) {
      const response = error.error;
      if (
        typeof response === 'object' &&
        response !== null &&
        'message' in response &&
        typeof response.message === 'string'
      ) {
        return response.message;
      }
    }

    if (error instanceof Error && error.message) {
      return error.message;
    }

    return 'Failed to load activity log details. Please try again.';
  }
}
