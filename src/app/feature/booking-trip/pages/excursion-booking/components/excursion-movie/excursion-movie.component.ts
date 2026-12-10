import {
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
  output,
  signal,
} from '@angular/core';
import { TranslateModule } from '@ngx-translate/core';
import { pageNumbers } from '../../utils/excursion.util';
import { NoDataExcursionComponent } from 'src/app/shared/svg/no-data-excursion/no-data-excursion.component';
import { NoDataComponent } from 'src/app/shared/components/no-data/no-data.component';
import type { Excursion } from '../../data-access/models/excursion-search-card.model';

export interface Movie {
  id: number;
  poster: string;
  title: string;
  genres: string[];
  language: string;
  duration: string;
  price: number;
  rating: number;
  reviewsCount: number;
}

@Component({
  selector: 'app-excursion-movie',
  standalone: true,
  imports: [TranslateModule, NoDataComponent],
  templateUrl: './excursion-movie.component.html',
  styleUrl: './excursion-movie.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ExcursionMovieComponent {
  readonly selectMovie = output<number>();
  readonly offlineRequest = output<void>();
  readonly backToSearch = output<void>();
  readonly moviesInput = input<Excursion[]>([], { alias: 'movies' });
  readonly loading = input<boolean>(false);

  readonly NoDataExcursionComponent = NoDataExcursionComponent;
  readonly currentPage = signal(1);
  readonly itemsPerPage = 6;

  readonly movies = computed<Movie[]>(() =>
    this.moviesInput().map((item) => ({
      id: item.id,
      poster: item.image,
      title: item.name,
      genres: item.tags,
      language: item.language ?? '',
      duration: item.duration,
      price: item.price,
      rating: item.rating,
      reviewsCount: item.reviewsCount,
    })),
  );

  readonly totalPages = computed(() =>
    Math.max(1, Math.ceil(this.movies().length / this.itemsPerPage)),
  );

  readonly paginatedMovies = computed(() => {
    const list = this.movies();
    const start = (this.currentPage() - 1) * this.itemsPerPage;
    return list.slice(start, start + this.itemsPerPage);
  });

  onPageChange(page: number): void {
    if (page >= 1 && page <= this.totalPages()) {
      this.currentPage.set(page);
    }
  }

  getPageNumbers(): number[] {
    return pageNumbers(this.totalPages());
  }

  onSelectMovie(movieId: number): void {
    this.selectMovie.emit(movieId);
  }

  onOfflineRequest(): void {
    this.offlineRequest.emit();
  }

  onBackToSearch(): void {
    this.backToSearch.emit();
  }
}
