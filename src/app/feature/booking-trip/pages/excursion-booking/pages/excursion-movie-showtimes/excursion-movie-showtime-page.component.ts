import { Component, inject, computed, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { toSignal } from '@angular/core/rxjs-interop';
import { map } from 'rxjs/operators';
import type { MovieShowtimeHeader } from '../../components/excursion-movie-showtime/excursion-movie-showtime.component';
import { ExcursionMovieShowtimeComponent } from '../../components/excursion-movie-showtime/excursion-movie-showtime.component';
import { RoutingUtil } from 'src/app/feature/booking-trip/utils/routing.util';
import { ExcursionBookingStore } from '../../state/excursion-booking.store';
import { isExcursionType } from '../../data-access/models/excursion-type';

@Component({
  selector: 'app-excursion-movie-showtime-page',
  standalone: true,
  imports: [ExcursionMovieShowtimeComponent],
  template: `
    <app-excursion-movie-showtime
      [activityId]="activityId()"
      [movieHeader]="movieHeader()"
      (closeEvent)="onClose()"
      (bookNow)="onBookNow()" />
  `,
})
export class ExcursionMovieShowtimePageComponent implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly routingUtil = inject(RoutingUtil);
  private readonly bookingStore = inject(ExcursionBookingStore);

  readonly id = toSignal(this.route.paramMap.pipe(map((p) => p.get('id'))), {
    initialValue: null as string | null,
  });

  readonly activityId = computed(() => Number(this.id()) || null);

  readonly movieHeader = computed<MovieShowtimeHeader>(() => {
    const movie = this.bookingStore.movieView();
    return {
      title: movie?.title || '',
      tags: movie?.tags ?? [],
      certification: movie?.certification || '',
      releaseDate: movie?.releaseDate || '',
      language: movie?.language || '',
      duration: movie?.duration || '',
      rating: movie?.rating ?? 0,
      reviewCount: movie?.reviewCount ?? 0,
    };
  });

  ngOnInit(): void {
    const id = Number(this.id());
    if (!id) {
      return;
    }
    const type = this.route.snapshot.queryParamMap.get('type');
    this.bookingStore.hydrateForActivity(
      id,
      isExcursionType(type) ? type : 'movie',
    );
    if (!this.bookingStore.details()) {
      this.bookingStore.loadDetails();
    }
  }

  onClose(): void {
    this.router.navigate(['../'], {
      relativeTo: this.route,
      queryParams: { type: 'movie' },
    });
  }

  onBookNow(): void {
    const excId = this.id();
    if (excId) {
      // After terms agree → seat & meal selection.
      this.routingUtil.navigate(`excursions/details-booking/${excId}/seat-meal`, {
        queryParams: { type: 'movie' },
      });
    }
  }
}
