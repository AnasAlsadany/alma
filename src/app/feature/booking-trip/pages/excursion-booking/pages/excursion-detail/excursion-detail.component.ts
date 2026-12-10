import { Component, computed, inject, DestroyRef } from '@angular/core';
import { TranslateModule } from '@ngx-translate/core';
import { ActivatedRoute } from '@angular/router';
import { takeUntilDestroyed, toSignal } from '@angular/core/rxjs-interop';
import { map } from 'rxjs/operators';
import type { ExcursionType } from '../../data-access/models/excursion-type';
import { isExcursionType } from '../../data-access/models/excursion-type';
import { ExcursionActivityContentComponent } from '../../components/excursion-activity-content/excursion-activity-content.component';
import { ExcursionDiningContentComponent } from '../../components/excursion-dining-content/excursion-dining-content.component';
import { ExcursionMovieContentComponent } from '../../components/excursion-movie-content/excursion-movie-content.component';
import { ExcursionBookingStore } from '../../state/excursion-booking.store';
import { toUiExcursionType } from '../../utils/excursion-search.util';

@Component({
  selector: 'app-excursion-detail',
  standalone: true,
  imports: [
    TranslateModule,
    ExcursionActivityContentComponent,
    ExcursionDiningContentComponent,
    ExcursionMovieContentComponent,
  ],
  templateUrl: './excursion-detail.component.html',
})
export class ExcursionDetailComponent {
  private readonly route = inject(ActivatedRoute);
  private readonly destroyRef = inject(DestroyRef);
  private readonly bookingStore = inject(ExcursionBookingStore);

  readonly id = toSignal(this.route.paramMap.pipe(map((p) => p.get('id'))), {
    initialValue: null as string | null,
  });

  readonly type = computed<ExcursionType>(() => {
    const stored = toUiExcursionType(this.bookingStore.context()?.excursionType);
    if (stored === 'dining' || stored === 'movie') {
      return stored;
    }
    const queryType = this.route.snapshot.queryParamMap.get('type');
    return isExcursionType(queryType) ? queryType : 'all-activity';
  });

  readonly isDining = computed(() => this.type() === 'dining');
  readonly isMovie = computed(() => this.type() === 'movie');
  readonly activityData = this.bookingStore.activityView;
  readonly diningData = this.bookingStore.diningView;
  readonly movieData = this.bookingStore.movieView;
  readonly loading = this.bookingStore.detailsLoading;

  constructor() {
    this.route.paramMap.pipe(takeUntilDestroyed(this.destroyRef)).subscribe((params) => {
      const id = Number(params.get('id'));
      const queryType = this.route.snapshot.queryParamMap.get('type');
      const type = isExcursionType(queryType) ? queryType : undefined;
      if (!id) {
        return;
      }
      this.bookingStore.hydrateForActivity(id, type);
      this.bookingStore.loadDetails();
      if (type !== 'movie') {
        this.bookingStore.loadAvailability();
      }
    });
  }
}
