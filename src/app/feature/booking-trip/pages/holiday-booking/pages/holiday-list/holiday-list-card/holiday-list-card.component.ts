import { ChangeDetectionStrategy, Component, computed, inject, input, output, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { TranslateModule } from '@ngx-translate/core';
import { CheckboxInputComponent } from 'src/app/shared/components/inputs/checkbox-input/checkbox-input.component';
import { HolidayPackageSearchItem } from '../../../services/models/holiday-search.models';
import { RoutingUtil } from '../../../../../utils/routing.util';

@Component({
  selector: 'app-holiday-list-card',
  standalone: true,
  imports: [CommonModule, FormsModule, TranslateModule, CheckboxInputComponent],
  templateUrl: './holiday-list-card.component.html',
  styleUrl: './holiday-list-card.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class HolidayListCardComponent {
  private readonly routingUtil = inject(RoutingUtil);

  holidays = input.required<HolidayPackageSearchItem[]>();
  showPagination = input<boolean>(true);
  itemsPerPage = input<number>(15);
  currentPage = input<number>(1);
  totalPages = input<number>(1);
  detailsRoute = input<string>('details');

  pageChange = output<number>();
  bookNow = output<number>();

  recommendedHolidays = computed(() => this.holidays().filter((holiday) => holiday.is_recommended));
  otherHolidays = computed(() => this.holidays().filter((holiday) => !holiday.is_recommended));

  readonly showOptions = signal(true);

  get showOptionsValue(): boolean {
    return this.showOptions();
  }

  set showOptionsValue(value: boolean) {
    this.showOptions.set(value);
  }

  onPageChange(page: number): void {
    if (page >= 1 && page <= this.totalPages()) {
      this.pageChange.emit(page);
    }
  }

  onSelect(holidayId: number): void {
    this.bookNow.emit(holidayId);
    this.routingUtil.navigate(`holidays/${this.detailsRoute()}/${holidayId}`);
  }

  getPageNumbers(): number[] {
    return Array.from({ length: this.totalPages() }, (_, i) => i + 1);
  }
}
