import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  HostListener,
  computed,
  inject,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormsModule } from '@angular/forms';
import { TranslateModule } from '@ngx-translate/core';
import { Subject, debounceTime, distinctUntilChanged, switchMap } from 'rxjs';
import { InputTextComponent } from 'shared/components/inputs';
import { DashboardFacade } from '../../facade/dashboard.facade';

@Component({
  selector: 'app-dashboard-search',
  standalone: true,
  imports: [FormsModule, TranslateModule, InputTextComponent],
  templateUrl: './dashboard-search.component.html',
  styleUrl: './dashboard-search.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DashboardSearchComponent {
  readonly facade = inject(DashboardFacade);
  private readonly destroyRef = inject(DestroyRef);
  private readonly host = inject(ElementRef<HTMLElement>);
  private readonly search$ = new Subject<string>();

  readonly isOpen = computed(() => {
    const results = this.facade.searchResults();
    if (!results) {
      return false;
    }
    return results.bookings.length > 0 || results.users.length > 0;
  });

  constructor() {
    this.search$
      .pipe(
        debounceTime(300),
        distinctUntilChanged(),
        switchMap((query) => this.facade.search(query)),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe();
  }

  onSearchChange(value: string): void {
    this.search$.next(value ?? '');
  }

  onSelectUser(userId: number): void {
    this.facade.selectEmployeeFromSearch(userId);
  }

  onSelectBooking(): void {
    this.facade.clearSearch();
  }

  @HostListener('document:click', ['$event'])
  onDocumentClick(event: MouseEvent): void {
    if (!this.host.nativeElement.contains(event.target as Node)) {
      this.facade.clearSearch();
    }
  }
}
