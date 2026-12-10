import {
  Component,
  input,
  output,
  signal,
  computed,
  OnInit,
  inject,
  ChangeDetectionStrategy,
  DestroyRef,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { TranslateModule } from '@ngx-translate/core';
import { FormsModule } from '@angular/forms';
import {
  Subject,
  catchError,
  finalize,
  of,
  switchMap,
  tap,
} from 'rxjs';
import {
  SelectInputComponent,
  SelectOption,
  SelectValue,
} from 'shared/components/inputs/select-input/select-input.component';
import { CinemaTermsDialogComponent } from '../cinema-terms-dialog/cinema-terms-dialog.component';
import { ExcursionApiService } from '../../data-access/api/excursion-api.service';
import { ExcursionBookingStore } from '../../state/excursion-booking.store';
import {
  mapMovieTerms,
  mapShowtimes,
  mapShowtimeOptions,
} from '../../utils/excursion-movie.mapper';
import type {
  MovieCinemaShowtime,
  MovieShowtimeFormat,
  MovieShowtimeOptions,
  MovieShowtimeSlot,
  MovieTerms,
} from '../../data-access/models/excursion-movie.model';

export interface MovieShowtimeHeader {
  title: string;
  tags: string[];
  certification: string;
  releaseDate: string;
  language: string;
  duration: string;
  rating: number;
  reviewCount: number;
}

export interface DateOption {
  id: string;
  dayLabel: string;
  dayNum: string;
  monthLabel: string;
}

function todayIsoLocal(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

/** Normalize to Y-m-d and clamp past dates to today (API requires >= today). */
function toBookableDateIso(value?: string | null): string {
  const today = todayIsoLocal();
  if (value && /^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return value < today ? today : value;
  }
  return today;
}

@Component({
  selector: 'app-excursion-movie-showtime',
  standalone: true,
  imports: [
    TranslateModule,
    FormsModule,
    SelectInputComponent,
    CinemaTermsDialogComponent,
  ],
  templateUrl: './excursion-movie-showtime.component.html',
  styleUrl: './excursion-movie-showtime.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ExcursionMovieShowtimeComponent implements OnInit {
  private readonly api = inject(ExcursionApiService);
  private readonly bookingStore = inject(ExcursionBookingStore);
  private readonly destroyRef = inject(DestroyRef);

  readonly closeEvent = output<void>();
  readonly bookNow = output<void>();
  readonly movieHeader = input.required<MovieShowtimeHeader>();
  readonly activityId = input<number | null>(null);

  readonly selectedDate = signal<DateOption | null>(null);
  readonly selectedCinema = signal<string | null>(null);
  readonly selectedFormat = signal<string | null>(null);
  readonly selectedDayPart = signal<string | null>(null);
  readonly selectedShowtimeId = signal<number | null>(null);
  readonly currentPage = signal(1);
  readonly totalPages = 1;
  readonly openTermsDialog = signal(false);
  readonly terms = signal<MovieTerms | null>(null);
  readonly loadingOptions = signal(false);
  readonly loadingShowtimes = signal(false);
  readonly loadingTerms = signal(false);

  readonly dateOptionsList = signal<DateOption[]>([]);
  readonly cinemaOptionsList = signal<SelectOption[]>([]);
  readonly formatOptionsList = signal<SelectOption[]>([]);
  readonly dayPartOptions = signal<SelectOption[]>([]);
  readonly cinemas = signal<MovieCinemaShowtime[]>([]);

  readonly dateOptions = computed(() => this.dateOptionsList());
  readonly cinemaOptions = computed(() => this.cinemaOptionsList());
  readonly formatOptions = computed(() => this.formatOptionsList());
  readonly filteredCinemas = computed(() => this.cinemas());
  readonly header = computed(() => this.movieHeader());
  readonly canBookNow = computed(() => !!this.selectedShowtimeId());

  /** Triggers options reload (date pills + dropdowns). */
  private readonly optionsReload$ = new Subject<string>();
  /** Triggers showtimes reload (optional filters). */
  private readonly showtimesReload$ = new Subject<void>();

  constructor() {
    this.optionsReload$
      .pipe(
        tap(() => this.loadingOptions.set(true)),
        switchMap((activityDate) => {
          const activityId = this.resolveActivityId();
          const bookableDate = toBookableDateIso(activityDate);
          if (!activityId) {
            this.loadingOptions.set(false);
            return of(null);
          }
          return this.api.getShowtimeOptions(activityId, bookableDate).pipe(
            catchError(() => of(null)),
            finalize(() => this.loadingOptions.set(false)),
          );
        }),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe((payload) => {
        if (!payload) {
          return;
        }
        const options = mapShowtimeOptions(payload);
        this.applyOptions(options);
        // After options (and default date) are ready, load showtimes.
        this.showtimesReload$.next();
      });

    this.showtimesReload$
      .pipe(
        tap(() => this.loadingShowtimes.set(true)),
        switchMap(() => {
          const activityId = this.resolveActivityId();
          const activityDate = toBookableDateIso(this.selectedDate()?.id);
          if (!activityId || !activityDate) {
            this.cinemas.set([]);
            this.loadingShowtimes.set(false);
            return of(null);
          }

          const body: Record<string, unknown> = {
            activity_date: activityDate,
          };
          const cinemaId = Number(this.selectedCinema());
          if (cinemaId > 0) {
            body['cinema_id'] = cinemaId;
          }
          const formatId = Number(this.selectedFormat());
          if (formatId > 0) {
            body['format_id'] = formatId;
          }
          const dayPart = this.selectedDayPart();
          if (dayPart) {
            body['day_part'] = dayPart;
          }

          return this.api.getShowtimes(activityId, body).pipe(
            catchError(() => of(null)),
            finalize(() => this.loadingShowtimes.set(false)),
          );
        }),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe((payload) => {
        this.cinemas.set(payload ? mapShowtimes(payload) : []);
      });
  }

  ngOnInit(): void {
    // Default date first so dropdowns + showtimes can load without waiting for a click.
    // Past search dates are clamped to today (API: activity_date >= today).
    const initialDate = toBookableDateIso(
      this.bookingStore.context()?.activityDate,
    );
    this.selectedDate.set({
      id: initialDate,
      dayLabel: '',
      dayNum: '',
      monthLabel: '',
    });
    if (this.bookingStore.context()?.activityDate !== initialDate) {
      this.bookingStore.updateContext({ activityDate: initialDate });
    }
    this.optionsReload$.next(initialDate);
  }

  close(): void {
    this.closeEvent.emit();
  }

  onBookNowClick(): void {
    const showtimeId = this.selectedShowtimeId();
    if (!showtimeId || this.loadingTerms()) {
      return;
    }

    // Open confirm immediately so the user always sees the dialog.
    // Terms load in the background (API failure must not block the UI).
    this.terms.set(null);
    this.openTermsDialog.set(true);
    this.loadingTerms.set(true);

    this.api
      .getMovieTerms(showtimeId)
      .pipe(
        catchError(() => of(null)),
        finalize(() => this.loadingTerms.set(false)),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe((payload) => {
        if (!payload) {
          return;
        }
        this.terms.set(mapMovieTerms(payload));
      });
  }

  onTermsAgree(): void {
    const showtimeId = this.selectedShowtimeId();
    const cinema = this.resolveSelectedCinema();
    const slot = this.resolveSelectedSlot();
    const terms = this.terms();
    if (!showtimeId || !terms) {
      return;
    }
    this.openTermsDialog.set(false);
    this.bookingStore.updateContext({
      movieShowtimeId: showtimeId,
      termsAccepted: true,
      cinemaName:
        terms?.cinema ||
        (cinema
          ? cinema.location
            ? `${cinema.name} - ${cinema.location}`
            : cinema.name
          : undefined),
      showtimeLabel: terms?.time || slot?.time,
      formatName:
        terms?.format ||
        this.resolveSelectedFormatName() ||
        slot?.formatName,
      activityDate: terms?.date || this.selectedDate()?.id,
    });
    this.bookNow.emit();
  }

  onTermsChangeShowtime(): void {
    // Stay on showtimes page; close confirm so user can pick another slot.
    this.openTermsDialog.set(false);
  }

  selectDate(option: DateOption): void {
    if (this.selectedDate()?.id === option.id) {
      return;
    }
    this.selectedDate.set(option);
    this.selectedShowtimeId.set(null);
    this.optionsReload$.next(option.id);
  }

  onCinemaChange(value: SelectValue): void {
    this.selectedCinema.set(this.toOptionalString(value));
    this.selectedShowtimeId.set(null);
    this.showtimesReload$.next();
  }

  onFormatChange(value: SelectValue): void {
    this.selectedFormat.set(this.toOptionalString(value));
    this.selectedShowtimeId.set(null);
    this.showtimesReload$.next();
  }

  onDayPartChange(value: SelectValue): void {
    this.selectedDayPart.set(this.toOptionalString(value));
    this.selectedShowtimeId.set(null);
    this.showtimesReload$.next();
  }

  getFormatsToShow(cinema: MovieCinemaShowtime): MovieShowtimeFormat[] {
    const formatId = Number(this.selectedFormat());
    const formatName = this.resolveSelectedFormatName();
    if (!formatId && !formatName) {
      return cinema.formats;
    }
    // Categories are theater types (Premium); format lives on each time slot.
    return cinema.formats
      .map((format) => ({
        ...format,
        times: format.times.filter((slot) => {
          if (formatId > 0 && slot.formatId != null) {
            return slot.formatId === formatId;
          }
          if (formatName && slot.formatName) {
            return slot.formatName === formatName;
          }
          // Fallback: category label may match format name (legacy payloads).
          return format.name === formatName;
        }),
      }))
      .filter((format) => format.times.length > 0);
  }

  toggleShowtime(
    _cinemaId: string,
    _formatName: string,
    slot: MovieShowtimeSlot,
  ): void {
    if (slot.disabled || slot.showtimeId <= 0) {
      return;
    }
    this.selectedShowtimeId.set(
      this.selectedShowtimeId() === slot.showtimeId ? null : slot.showtimeId,
    );
  }

  isShowtimeSelected(
    _cinemaId: string,
    _formatName: string,
    slot: MovieShowtimeSlot,
  ): boolean {
    return this.selectedShowtimeId() === slot.showtimeId;
  }

  isShowtimeDisabled(
    _format: MovieShowtimeFormat,
    slot: MovieShowtimeSlot,
  ): boolean {
    return !!slot.disabled;
  }

  setPage(page: number): void {
    if (page >= 1 && page <= this.totalPages) {
      this.currentPage.set(page);
    }
  }

  trackByDateOption(_index: number, opt: DateOption): string {
    return opt.id;
  }

  trackByCinemaId(_index: number, cinema: MovieCinemaShowtime): string {
    return cinema.id;
  }

  trackByFormatName(_index: number, format: MovieShowtimeFormat): string {
    return format.name;
  }

  trackByTime(_index: number, slot: MovieShowtimeSlot): string {
    return String(slot.showtimeId || slot.time);
  }

  private applyOptions(options: MovieShowtimeOptions): void {
    const today = todayIsoLocal();
    const dateOptions = options.dates
      .filter((item) => item.date >= today)
      .map((item) => ({
        id: item.date,
        dayLabel: item.weekday,
        dayNum: String(item.day),
        monthLabel: item.month,
      }));
    this.dateOptionsList.set(dateOptions);

    const preferred = toBookableDateIso(
      options.activityDate ||
        options.dates.find((item) => item.isSelected)?.date ||
        this.selectedDate()?.id,
    );
    const selectedId =
      dateOptions.find((item) => item.id === preferred)?.id ||
      dateOptions[0]?.id;

    if (selectedId) {
      const match =
        dateOptions.find((item) => item.id === selectedId) ?? dateOptions[0];
      if (match) {
        this.selectedDate.set(match);
      }
    }

    this.cinemaOptionsList.set(
      options.cinemas.map((cinema) => ({
        value: String(cinema.id),
        label: cinema.location
          ? `${cinema.name} - ${cinema.location}`
          : cinema.name,
      })),
    );
    this.formatOptionsList.set(
      options.formats.map((format) => ({
        value: String(format.id),
        label: format.name,
      })),
    );
    this.dayPartOptions.set(
      options.dayParts.map((part) => ({
        value: part.value,
        label: part.label,
      })),
    );

    this.pruneIfInvalid(
      this.selectedCinema,
      this.cinemaOptionsList().map((opt) => String(opt.value)),
    );
    this.pruneIfInvalid(
      this.selectedFormat,
      this.formatOptionsList().map((opt) => String(opt.value)),
    );
    this.pruneIfInvalid(
      this.selectedDayPart,
      this.dayPartOptions().map((opt) => String(opt.value)),
    );
  }

  private resolveActivityId(): number | null {
    return this.activityId() ?? this.bookingStore.context()?.activityId ?? null;
  }

  private resolveSelectedCinema(): MovieCinemaShowtime | undefined {
    const showtimeId = this.selectedShowtimeId();
    if (showtimeId) {
      const owning = this.cinemas().find((cinema) =>
        cinema.formats.some((format) =>
          format.times.some((slot) => slot.showtimeId === showtimeId),
        ),
      );
      if (owning) {
        return owning;
      }
    }
    const filterId = this.selectedCinema();
    if (filterId) {
      return this.cinemas().find((cinema) => cinema.id === filterId);
    }
    return this.cinemas()[0];
  }

  private resolveSelectedSlot(): MovieShowtimeSlot | undefined {
    const id = this.selectedShowtimeId();
    if (!id) {
      return undefined;
    }
    for (const cinema of this.cinemas()) {
      for (const format of cinema.formats) {
        const slot = format.times.find((time) => time.showtimeId === id);
        if (slot) {
          return slot;
        }
      }
    }
    return undefined;
  }

  private resolveSelectedFormatName(): string | null {
    const id = this.selectedFormat();
    if (!id) {
      return null;
    }
    return (
      this.formatOptionsList().find((option) => String(option.value) === id)
        ?.label ?? null
    );
  }

  private toOptionalString(value: SelectValue): string | null {
    if (typeof value === 'string' || typeof value === 'number') {
      const normalized = String(value).trim();
      return normalized || null;
    }
    return null;
  }

  private pruneIfInvalid(
    selection: {
      (): string | null;
      set(value: string | null): void;
    },
    allowed: string[],
  ): void {
    const current = selection();
    if (current && !allowed.includes(current)) {
      selection.set(null);
    }
  }
}
