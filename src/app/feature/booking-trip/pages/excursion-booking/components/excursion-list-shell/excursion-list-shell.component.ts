import { Component, inject, input, output, signal } from '@angular/core';
import { Location } from '@angular/common';
import { TranslateModule } from '@ngx-translate/core';

import { SearchbarExcursionListComponent } from '../searchbar-excursion-list/searchbar-excursion-list.component';
import { FiltersSidebarExcursionListComponent } from '../filters-sidebar-excursion-list/filters-sidebar-excursion-list.component';
import { OfflineRequestExcursionDrawerComponent } from '../offline-request-excursion-drawer/offline-request-excursion-drawer.component';
import { ExcursionAllActivityComponent } from '../excursion-all-activity/excursion-all-activity.component';
import { ExcursionMovieComponent } from '../excursion-movie/excursion-movie.component';
import type { Excursion } from '../excursion-card-list/excursion-card-list.component';
import type { ExcursionType } from '../../data-access/models/excursion-type';

@Component({
  selector: 'app-excursion-list-shell',
  standalone: true,
  imports: [
    TranslateModule,
    SearchbarExcursionListComponent,
    FiltersSidebarExcursionListComponent,
    OfflineRequestExcursionDrawerComponent,
    ExcursionAllActivityComponent,
    ExcursionMovieComponent,
  ],
  templateUrl: './excursion-list-shell.component.html',
  styleUrl: './excursion-list-shell.component.css',
})
export class ExcursionListShellComponent {
  private readonly location = inject(Location);

  readonly showMapSection = input<boolean>(false);
  readonly isMovie = input<boolean>(false);
  readonly excursionType = input<ExcursionType>('all-activity');
  readonly excursions = input<Excursion[]>([]);
  readonly loading = input<boolean>(false);

  readonly selectExcursion = output<number>();

  readonly isOfflineRequestDrawerOpen = signal<boolean>(false);

  onOfflineRequest(): void {
    this.isOfflineRequestDrawerOpen.set(true);
  }

  onOfflineRequestDrawerClose(isOpen: boolean): void {
    this.isOfflineRequestDrawerOpen.set(isOpen);
  }

  onBackToSearch(): void {
    this.location.back();
  }

  onSelectExcursion(id: number): void {
    this.selectExcursion.emit(id);
  }
}
