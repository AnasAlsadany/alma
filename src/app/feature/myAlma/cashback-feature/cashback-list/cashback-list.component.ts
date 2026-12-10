import { UpperCasePipe } from '@angular/common';
import { Component, DestroyRef, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import {
  NavigationEnd,
  Router,
  RouterLink,
  RouterLinkActive,
  RouterOutlet,
} from '@angular/router';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { filter } from 'rxjs/operators';

import { PageHeadComponent } from '../../../../shared/components/page-head/page-head.component';
import { CustomBtnComponent } from '../../../../shared/components/button/custom-btn/custom-btn.component';
import { SnackbarService } from '../../../../shared/components/snackbar/snackbar.service';
import { CashbackService } from '../cashback.service';
import { CashbackFiltersState } from '../state/cashback-filters.state';
import { cashbackErrorMessage } from '../utils/cashback-error.util';

type CashbackTab = 'corporate' | 'cashback';

@Component({
  selector: 'app-cashback-list',
  imports: [
    PageHeadComponent,
    UpperCasePipe,
    RouterLink,
    RouterLinkActive,
    RouterOutlet,
    CustomBtnComponent,
    TranslateModule,
  ],
  templateUrl: './cashback-list.component.html',
  styleUrl: './cashback-list.component.css',
})
export class CashbackListComponent {
  private readonly router = inject(Router);
  private readonly destroyRef = inject(DestroyRef);
  private readonly translate = inject(TranslateService);
  private readonly cashbackService = inject(CashbackService);
  private readonly snackbar = inject(SnackbarService);
  private readonly filtersState = inject(CashbackFiltersState);

  activeTab: CashbackTab = 'corporate';
  exporting = false;

  constructor() {
    this.syncTab(this.router.url);
    this.router.events
      .pipe(
        filter((event): event is NavigationEnd => event instanceof NavigationEnd),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe((event) => this.syncTab(event.urlAfterRedirects));
  }

  /** Export belongs to the achievements tab, Add belongs to the schemes tab. */
  get isCorporateTab(): boolean {
    return this.activeTab === 'corporate';
  }

  get isSchemeTab(): boolean {
    return this.activeTab === 'cashback';
  }

  private syncTab(url: string): void {
    this.activeTab = url.includes('/list/cashback') ? 'cashback' : 'corporate';
  }

  exportReport(): void {
    if (this.exporting) {
      return;
    }

    this.exporting = true;
    this.cashbackService
      .exportAchievements(this.filtersState.achievements())
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (blob) => {
          this.exporting = false;
          this.downloadBlob(blob, 'cashback-achievements.xlsx');
        },
        error: (error) => {
          this.exporting = false;
          this.snackbar.error(
            cashbackErrorMessage(error) ||
              this.translate.instant('EXPORT_FAILED') ||
              'Export failed',
          );
        },
      });
  }

  private downloadBlob(blob: Blob, filename: string): void {
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  }

  addCashbackSchema(): void {
    this.router.navigate(['/alma/cashback/create-cashback-schema']);
  }
}
