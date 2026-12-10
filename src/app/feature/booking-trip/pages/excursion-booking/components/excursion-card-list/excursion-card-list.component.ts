import {
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
  output,
} from '@angular/core';
import { TranslateModule } from '@ngx-translate/core';
import type { Excursion } from '../../data-access/models/excursion-search-card.model';
import { pageNumbers } from '../../utils/excursion.util';

export type { Excursion } from '../../data-access/models/excursion-search-card.model';

@Component({
  selector: 'app-excursion-card-list',
  standalone: true,
  imports: [TranslateModule],
  templateUrl: './excursion-card-list.component.html',
  styleUrl: './excursion-card-list.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ExcursionCardListComponent {
  // Inputs
  excursions = input.required<Excursion[]>();
  /** 'all-activity' shows duration; 'dining' shows "Booked X times today" instead. */
  cardType = input<'all-activity' | 'dining'>('all-activity');
  showPagination = input<boolean>(true);
  itemsPerPage = input<number>(10);
  currentPage = input<number>(1);
  totalPages = input<number>(1);

  // Outputs
  pageChange = output<number>();
  selectExcursion = output<number>();

  // Computed paginated excursions
  paginatedExcursions = computed(() => {
    const allExcursions = this.excursions();
    if (!this.showPagination()) {
      return allExcursions;
    }
    const start = (this.currentPage() - 1) * this.itemsPerPage();
    const end = start + this.itemsPerPage();
    return allExcursions.slice(start, end);
  });

  onPageChange(page: number): void {
    if (page >= 1 && page <= this.totalPages()) {
      this.pageChange.emit(page);
    }
  }

  onSelectExcursion(excursionId: number): void {
    this.selectExcursion.emit(excursionId);
    // Navigation will be handled by parent component to avoid circular dependency
  }

  getPageNumbers(): number[] {
    return pageNumbers(this.totalPages());
  }
}
