import {
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
  output,
  signal,
} from '@angular/core';
import { TranslateModule } from '@ngx-translate/core';

import { NoDataExcursionComponent } from 'src/app/shared/svg/no-data-excursion/no-data-excursion.component';
import { NoDataComponent } from 'src/app/shared/components/no-data/no-data.component';
import { ExcursionCardListComponent, Excursion } from '../excursion-card-list/excursion-card-list.component';

@Component({
  selector: 'app-excursion-all-activity',
  standalone: true,
  imports: [
    TranslateModule,
    ExcursionCardListComponent,
    NoDataComponent
  ],
  templateUrl: './excursion-all-activity.component.html',
  styleUrl: './excursion-all-activity.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ExcursionAllActivityComponent {
  readonly showMapSection = input<boolean>(false);
  readonly excursions = input<Excursion[]>([]);
  readonly loading = input<boolean>(false);

  readonly selectExcursion = output<number>();
  readonly backToSearch = output<void>();

  readonly NoDataExcursionComponent = NoDataExcursionComponent;

  readonly currentPage = signal<number>(1);
  readonly itemsPerPage = 10;

  readonly totalPages = computed(() =>
    Math.max(1, Math.ceil(this.excursions().length / this.itemsPerPage))
  );

  onPageChange(page: number): void {
    this.currentPage.set(page);
  }

  onSelectExcursion(excursionId: number): void {
    this.selectExcursion.emit(excursionId);
  }

  onBackToSearch(): void {
    this.backToSearch.emit();
  }
}
