import {
  ChangeDetectionStrategy,
  Component,
  inject,
  input,
  output,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { TranslateModule } from '@ngx-translate/core';
import { VisaDestinationCard } from '../../../services/models/visa-search.models';
import { RoutingUtil } from '../../../../../utils/routing.util';
import { getCheapestPlanPrice } from '../../../utils/visa-search.utils';

@Component({
  selector: 'app-visa-list-card',
  standalone: true,
  imports: [CommonModule, TranslateModule],
  templateUrl: './visa-list-card.component.html',
  styleUrl: './visa-list-card.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class VisaListCardComponent {
  private readonly routingUtil = inject(RoutingUtil);

  destinations = input.required<VisaDestinationCard[]>();
  showPagination = input<boolean>(true);
  itemsPerPage = input<number>(15);
  currentPage = input<number>(1);
  totalPages = input<number>(1);

  pageChange = output<number>();

  onSelect(destinationId: number): void {
    this.routingUtil.navigate(`visas/details/${destinationId}`);
  }

  onPageChange(page: number): void {
    if (page >= 1 && page <= this.totalPages()) {
      this.pageChange.emit(page);
    }
  }

  getPageNumbers(): number[] {
    return Array.from({ length: this.totalPages() }, (_, i) => i + 1);
  }

  getPrice(destination: VisaDestinationCard): number | null {
    return getCheapestPlanPrice(destination.plans);
  }

  getApplyDate(destination: VisaDestinationCard): string {
    return (
      destination.apply_by_date ||
      destination.apply_date ||
      destination.plans?.[0]?.apply_by_date ||
      destination.plans?.[0]?.apply_date ||
      ''
    );
  }

  getCurrency(destination: VisaDestinationCard): string {
    return destination.currency || destination.plans?.[0]?.currency || 'SAR';
  }

  getCategoryLabel(destination: VisaDestinationCard): string {
    return (destination.visa_category || 'E-VISA').toUpperCase();
  }
}
