import { Component, computed, effect, inject } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { toSignal } from '@angular/core/rxjs-interop';
import { map } from 'rxjs/operators';
import type { ExcursionType } from '../../data-access/models/excursion-type';
import { isExcursionType } from '../../data-access/models/excursion-type';
import { ExcursionAllActivityComponent } from '../../components/excursion-all-activity/excursion-all-activity.component';
import { ExcursionMovieComponent } from '../../components/excursion-movie/excursion-movie.component';

@Component({
  selector: 'app-excursion-booking-details',
  standalone: true,
  imports: [
    ExcursionAllActivityComponent,
    ExcursionMovieComponent
  ],
  templateUrl: './excursion-booking-details.component.html',
  styleUrl: './excursion-booking-details.component.css'
})
export class ExcursionBookingDetailsComponent {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);

  private readonly queryType = toSignal(
    this.route.queryParamMap.pipe(
      map((q) => {
        const t = q.get('type') ?? 'all-activity';
        return isExcursionType(t) ? t : ('all-activity' as ExcursionType);
      })
    ),
    { initialValue: 'all-activity' as ExcursionType }
  );

  readonly excursionType = computed(() => this.queryType());
  readonly showAllActivity = computed(() => this.excursionType() === 'all-activity');
  readonly showDining = computed(() => this.excursionType() === 'dining');
  readonly showMovie = computed(() => this.excursionType() === 'movie');

  constructor() {
    effect(() => {
      const type = this.queryType();
      const path = type === 'all-activity' ? ['list'] : ['list', type];
      this.router.navigate(path, { relativeTo: this.route.parent ?? undefined, replaceUrl: true });
    });
  }
}
