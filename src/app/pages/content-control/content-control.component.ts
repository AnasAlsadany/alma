import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  signal,
  inject,
  OnInit,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { CommonModule } from '@angular/common';
import { Router, RouterModule, NavigationEnd } from '@angular/router';
import { filter, catchError, finalize, of } from 'rxjs';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { SelectableCardComponent } from 'shared/components/selectable-card/selectable-card.component';
import { PageHeadComponent } from 'shared/components/page-head/page-head.component';
import { TabsComponent } from '../../feature/booking-trip/shared/ui/tabs/tabs.component';
import { CustomBtnComponent } from 'shared/components/button/custom-btn/custom-btn.component';
import { VendorsState } from './vendors/state/vendors.state';
import { CorporateState } from './corporate/state/corporate.state';
import { CorporateListPageComponent } from './corporate/pages/corporate-list-page/corporate-list-page.component';
import { ContentControlApiService } from './services/content-control-api.service';
import { CONTENT_CONTROL_ALL_CATEGORY_ID } from './constants/content-control-api.constants';
import type { ContentControlSidebarCategory } from './models/content-control.models';
import type { VendorServiceOption } from './models/content-control.models';
import {
  mapVendorServiceOptionToCategory,
  resolveVendorServiceIcon,
  resolveVendorServiceLabelKey,
} from './utils/vendor-service-type.util';

@Component({
  selector: 'app-content-control',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    TranslateModule,
    PageHeadComponent,
    TabsComponent,
    CustomBtnComponent,
    SelectableCardComponent,
    CorporateListPageComponent,
  ],
  templateUrl: './content-control.component.html',
  styleUrl: './content-control.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ContentControlComponent implements OnInit {
  private readonly router = inject(Router);
  private readonly destroyRef = inject(DestroyRef);
  private readonly vendorsState = inject(VendorsState);
  private readonly corporateState = inject(CorporateState);
  private readonly contentControlApi = inject(ContentControlApiService);
  private readonly translate = inject(TranslateService);

  readonly selectedId = signal<string>(CONTENT_CONTROL_ALL_CATEGORY_ID);
  readonly categories = signal<ContentControlSidebarCategory[]>([
    {
      id: CONTENT_CONTROL_ALL_CATEGORY_ID,
      label: '',
      icon: resolveVendorServiceIcon(CONTENT_CONTROL_ALL_CATEGORY_ID),
    },
  ]);
  readonly categoriesLoading = signal(false);
  readonly showVendorToolbar = this.vendorsState.showVendorToolbar;

  readonly isStandaloneRoute = signal<boolean>(false);
  readonly isVendorsListRoute = signal<boolean>(true);

  readonly activeTabValue = signal<string>('CONTENT_CONTROL.VENDORS');
  readonly tabLabels = ['CONTENT_CONTROL.VENDORS', 'CONTENT_CONTROL.CORPORATE'];

  readonly allCategoryId = CONTENT_CONTROL_ALL_CATEGORY_ID;

  private serviceTypeOptions: VendorServiceOption[] = [];

  private static readonly VENDORS_LIST_URL = /\/content-control\/vendors\/?$/;
  private static readonly STANDALONE_URL =
    /\/content-control\/(vendors\/(add|add-manually|[^/]+(\/edit)?)|corporate\/[^/]+)\/?$/;

  ngOnInit(): void {
    this.loadSidebarCategories();
    this.updateRouteFlags();

    this.translate.onLangChange
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(() => this.rebuildSidebarCategories());

    this.router.events
      .pipe(
        filter((e): e is NavigationEnd => e instanceof NavigationEnd),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe(() => this.updateRouteFlags());
  }

  private loadSidebarCategories(): void {
    this.categoriesLoading.set(true);

    this.contentControlApi
      .getVendorServiceOptions()
      .pipe(
        takeUntilDestroyed(this.destroyRef),
        catchError(() => of(null)),
        finalize(() => this.categoriesLoading.set(false)),
      )
      .subscribe((response) => {
        this.serviceTypeOptions = response?.data?.service_types ?? [];
        this.rebuildSidebarCategories();
      });
  }

  getCategoryLabel(category: ContentControlSidebarCategory): string {
    if (category.id === CONTENT_CONTROL_ALL_CATEGORY_ID) {
      return this.translate.instant('CONTENT_CONTROL.ALL');
    }

    const labelKey = resolveVendorServiceLabelKey(category.id);
    return labelKey ? this.translate.instant(labelKey) : category.label;
  }

  private rebuildSidebarCategories(): void {
    const allCategory: ContentControlSidebarCategory = {
      id: CONTENT_CONTROL_ALL_CATEGORY_ID,
      label: this.translate.instant('CONTENT_CONTROL.ALL'),
      icon: resolveVendorServiceIcon(CONTENT_CONTROL_ALL_CATEGORY_ID),
    };

    this.categories.set([
      allCategory,
      ...this.serviceTypeOptions.map((option) => {
        const mapped = mapVendorServiceOptionToCategory(option);
        return {
          ...mapped,
          label: this.getCategoryLabel(mapped),
        };
      }),
    ]);
  }

  private updateRouteFlags(): void {
    const url = this.router.url;
    const standalone = ContentControlComponent.STANDALONE_URL.test(url);

    this.isStandaloneRoute.set(standalone);
    this.isVendorsListRoute.set(ContentControlComponent.VENDORS_LIST_URL.test(url));

    if (!standalone) {
      this.activeTabValue.set(
        url.includes('/corporate') ? 'CONTENT_CONTROL.CORPORATE' : 'CONTENT_CONTROL.VENDORS',
      );
    }
  }

  selectCategory(id: string): void {
    this.selectedId.set(id);
    this.vendorsState.setContentCategoryId(id);
  }

  onTabChange(tab: string): void {
    this.activeTabValue.set(tab);
    if (tab === 'CONTENT_CONTROL.CORPORATE') {
      this.corporateState.ensureLoaded();
      this.router.navigate(['/alma/content-control/corporate']);
    } else {
      this.router.navigate(['/alma/content-control/vendors']);
    }
  }

  onAddVendor(): void {
    this.router.navigate(['/alma/content-control/vendors/add']);
  }
}
