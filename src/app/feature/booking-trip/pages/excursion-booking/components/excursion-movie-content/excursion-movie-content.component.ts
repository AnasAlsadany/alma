import { Component, input, inject, signal } from '@angular/core';
import { Location } from '@angular/common';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';
import { TranslateModule } from '@ngx-translate/core';
import { Router, ActivatedRoute } from '@angular/router';
import { CustomBtnComponent } from 'src/app/shared/components/button/custom-btn/custom-btn.component';
import { scrollToSectionId } from '../../utils/excursion.util';

export type {
  ExcursionMovieData,
  MovieCastMember,
  MovieCrewMember,
  MovieDetailRow,
} from '../../data-access/models/excursion-movie-detail.model';
import type { ExcursionMovieData } from '../../data-access/models/excursion-movie-detail.model';

const DEFAULT_MOVIE: ExcursionMovieData = {
  title: 'F1',
  tags: ['Vox', 'Social', 'Drama'],
  certification: 'UA16+',
  releaseDate: '27 Jun, 2025',
  language: 'English',
  duration: '02:35 hr',
  rating: 4.5,
  reviewCount: 201,
  posterUrl: 'assets/FakeImage/hotel1.svg',
  trailerThumbnailUrl: 'assets/FakeImage/hotel2.svg',
  trailerTitle: 'F1 | Main Trailer',
  trailerUrl: 'https://www.youtube.com/watch?v=2Vv-BfVoq4g',
  about: {
    description:
      'Sonny Hayes (Brad Pitt), a former Formula 1 driver who steps back into the cockpit to mentor a promising young driver, Joshua Pearce (Damson Idris). As they navigate the high-stakes world of racing, family tensions and past rivalries resurface.\n\nSet against the backdrop of the world\'s most prestigious races, F1 explores themes of legacy, ambition, and the bonds that define us both on and off the track.',
    details: [
      { label: 'Release Date', value: '26 June 2025' },
      { label: 'Language', value: 'English' },
      { label: 'Subtitle(s)', value: 'Arabic' },
    ],
  },
  cast: [
    { name: 'Brad Pitt', role: 'Sonny Hayes', imageUrl: 'assets/FakeImage/image copy.png' },
    { name: 'Damson Idris', role: 'Joshua Pearce', imageUrl: 'assets/FakeImage/image copy.png' },
    { name: 'Kerry Condon', role: 'Kate McKenna', imageUrl: 'assets/FakeImage/image copy.png' },
    { name: 'Tobias Menzies', role: 'Peter Banning', imageUrl: 'assets/FakeImage/image copy.png' },
    { name: 'Javier Bardem', role: 'Ruben Cervantes', imageUrl: 'assets/FakeImage/image copy.png' },
  ],
  crew: [
    { name: 'Joseph Kosinski', role: 'Director, Producer', imageUrl: 'assets/FakeImage/image copy.png' },
    { name: 'Brad Pitt', role: 'Producer', imageUrl: 'assets/FakeImage/image copy.png' },
    { name: 'Ehren Kruger', role: 'Screenplay', imageUrl: 'assets/FakeImage/image copy.png' },
  ],
  reviews: {
    rating: 4.5,
    verdict: 'Awesome',
    count: 201,
    items: [
      {
        user: 'Ahmed Raisi',
        userImg: 'assets/FakeImage/image copy.png',
        rating: 5,
        date: 'Sunday, 22 June 2025',
        comment: 'Incredible racing sequences and a powerful performance from Brad Pitt. A must-watch for F1 fans.',
      },
    ],
  },
  sidebar: {
    fromPrice: 10,
    currency: 'SAR',
    nonRefundable: true,
    isInPolicy: true,
    bookButtonLabel: 'BOOK TICKET',
    cancellationPolicyText: 'Enjoy full flexibility with free cancellation up to 24 hours before your booking.',
  },
};

@Component({
  selector: 'app-excursion-movie-content',
  standalone: true,
  imports: [TranslateModule, CustomBtnComponent],
  templateUrl: './excursion-movie-content.component.html',
  styleUrl: './excursion-movie-content.component.css',
})
export class ExcursionMovieContentComponent {
  private readonly location = inject(Location);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  private readonly sanitizer = inject(DomSanitizer);

  readonly activeSection = signal<string>('about');
  readonly trailerPlaying = signal(false);
  id = input<string | null>(null);
  movieData = input<ExcursionMovieData | null>(null, { alias: 'movieData' });

  get data(): ExcursionMovieData {
    return this.movieData() ?? DEFAULT_MOVIE;
  }

  get sidebar(): ExcursionMovieData['sidebar'] {
    return this.data.sidebar;
  }

  goBack(): void {
    this.location.back();
  }

  /** Navigate to showtime selection page (details/:id/showtimes) */
  openShowtimePicker(): void {
    const id = this.id();
    if (id) {
      this.router.navigate(['details', id, 'showtimes'], {
        relativeTo: this.route.parent,
        queryParams: { type: 'movie' },
      });
    }
  }

  scrollToSection(sectionId: string, event?: Event): void {
    scrollToSectionId(sectionId, event, (id) => this.activeSection.set(id));
  }

  playTrailer(): void {
    this.trailerPlaying.set(true);
  }

  /** Convert YouTube watch/shorts URL to embed URL with autoplay; returns safe URL for iframe */
  getEmbedUrl(url: string): SafeResourceUrl {
    if (!url) return this.sanitizer.bypassSecurityTrustResourceUrl('');
    let embed = '';
    try {
      if (url.includes('youtube.com/watch?v=')) {
        const videoId = new URL(url).searchParams.get('v') ?? '';
        embed = videoId ? `https://www.youtube.com/embed/${videoId}?autoplay=1` : url;
      } else if (url.includes('youtu.be/')) {
        const videoId = new URL(url).pathname.slice(1).split('?')[0];
        embed = videoId ? `https://www.youtube.com/embed/${videoId}?autoplay=1` : url;
      } else if (url.includes('youtube.com/embed/')) {
        embed = url.includes('?') ? `${url}&autoplay=1` : `${url}?autoplay=1`;
      } else {
        embed = url;
      }
      return this.sanitizer.bypassSecurityTrustResourceUrl(embed);
    } catch {
      return this.sanitizer.bypassSecurityTrustResourceUrl(url);
    }
  }
}
