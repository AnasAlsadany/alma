import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  HostListener,
  OnInit,
  ViewChild,
  computed,
  inject,
  signal,
} from '@angular/core';
import { Router } from '@angular/router';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Subject, debounceTime, distinctUntilChanged } from 'rxjs';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { PageHeadComponent } from '../../../../shared/components/page-head/page-head.component';
import { CustomBtnComponent } from '../../../../shared/components/button/custom-btn/custom-btn.component';
import { ConfirmCardComponent } from '../../../../shared/components/cards/confirm-card/confirm-card.component';
import { SnackbarService } from '../../../../shared/components/snackbar';
import { TabsComponent } from '../../../booking-trip/shared/ui/tabs/tabs.component';
import { MarkupState } from '../state/markup.state';
import { MarkupFilterComponent } from '../components/markup-filter/markup-filter.component';
import { MarkupTableComponent } from '../components/markup-table/markup-table.component';
import type {
  MarkupCorporate,
  MarkupProfile,
  MarkupRow,
  MarkupTabType,
} from '../models/markup.model';
import type { TableAction } from '../../../../shared/components/tables/custom-table/custom-table.component';
import { getEditRouteType } from '../utils/get-edit-route-type';

@Component({
  selector: 'app-markup-page',
  standalone: true,
  imports: [
    TranslateModule,
    PageHeadComponent,
    CustomBtnComponent,
    ConfirmCardComponent,
    TabsComponent,
    MarkupFilterComponent,
    MarkupTableComponent,
  ],
  templateUrl: './markup-page.component.html',
  styleUrl: './markup-page.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MarkupPageComponent implements OnInit {
  private readonly router = inject(Router);
  private readonly destroyRef = inject(DestroyRef);
  private readonly snackbarService = inject(SnackbarService);
  private readonly translate = inject(TranslateService);
  readonly state = inject(MarkupState);

  private readonly corporateSearch$ = new Subject<string>();

  readonly corporateTerm = signal('');
  readonly corporateOpen = signal(false);

  @ViewChild('corporatePicker')
  private corporatePicker?: ElementRef<HTMLElement>;
  readonly pendingProfileDelete = signal<MarkupProfile | null>(null);
  readonly pendingRuleDelete = signal<MarkupRow | null>(null);

  readonly tabs = computed(() => this.state.tabs() as string[]);
  readonly activeTabModel = computed(() => this.state.activeTab() as string);
  readonly selectedProfileId = computed(() => this.state.selectedProfile()?.id ?? null);

  readonly corporateResults = computed(() =>
    this.corporateOpen() ? this.state.corporates() : []
  );

  readonly corporatePanelVisible = computed(() => this.corporateOpen());
  readonly corporatePanelLoading = computed(
    () => this.state.corporatesLoading() && this.corporateResults().length === 0
  );

  private openedAt = 0;

  readonly tableActions: TableAction[] = [
    { label: '', icon: 'edit', action: () => {} },
    { label: '', icon: 'delete', skipConfirmation: true, action: () => {} },
  ];

  ngOnInit(): void {
    this.state.loadOptions();
    this.state.loadCorporates();
    this.state.loadProfiles();
  }

  onCorporateFieldFocus(): void {
    this.openCorporatePanel();
  }

  onCorporateFieldClick(event: Event): void {
    event.stopPropagation();
    this.openCorporatePanel();
  }

  private openCorporatePanel(): void {
    this.openedAt = Date.now();
    this.corporateOpen.set(true);
    if (!this.corporateTerm().trim() && !this.state.corporates().length) {
      this.state.loadCorporates();
    }
  }

  onCorporateSearchInput(event: Event): void {
    const term = (event.target as HTMLInputElement)?.value ?? '';
    this.corporateTerm.set(term);
    this.openedAt = Date.now();
    this.corporateOpen.set(true);
    this.corporateSearch$.next(term.trim());
  }

  @HostListener('document:click', ['$event'])
  onDocumentClick(event: MouseEvent): void {
    if (!this.corporateOpen()) {
      return;
    }
    if (Date.now() - this.openedAt < 250) {
      return;
    }
    const target = event.target as Node | null;
    if (target && !this.corporatePicker?.nativeElement.contains(target)) {
      this.corporateOpen.set(false);
    }
  }

  onPickCorporate(corporate: MarkupCorporate): void {
    const alreadySelected = this.state.selectedCorporate()?.id === corporate.id;
    this.corporateTerm.set('');
    this.corporateOpen.set(false);
    if (alreadySelected) {
      this.state.clearCorporate();
    } else {
      this.state.selectCorporate(corporate);
    }
    this.state.loadCorporates();
  }

  onConfigSelect(profile: MarkupProfile): void {
    this.state.selectProfile(profile);
  }

  onTabChange(tab: string): void {
    this.state.setActiveTab(tab as MarkupTabType);
  }

  onAddMarkup(): void {
    this.router.navigate(['/alma/markup/add']);
  }

  onRowAction(event: { action: TableAction; row: MarkupRow }): void {
    const { action, row } = event;
    if (action.icon === 'edit') {
      return;
    }
    if (action.icon === 'delete') {
      this.pendingRuleDelete.set(row);
    }
  }

  onProfileDeleteRequest(profile: MarkupProfile): void {
    this.pendingProfileDelete.set(profile);
  }

  cancelProfileDelete(): void {
    this.pendingProfileDelete.set(null);
  }

  confirmProfileDelete(): void {
    const profile = this.pendingProfileDelete();
    this.pendingProfileDelete.set(null);
    if (!profile) {
      return;
    }
    this.state.deleteProfile(profile).subscribe((result) => {
      if (result.ok) {
        this.snackbarService.success(this.translate.instant('MARKUP_DELETED'));
        return;
      }
      this.snackbarService.error(
        result.message || this.translate.instant('MARKUP_SAVE_FAILED')
      );
    });
  }

  cancelRuleDelete(): void {
    this.pendingRuleDelete.set(null);
  }

  confirmRuleDelete(): void {
    const row = this.pendingRuleDelete();
    this.pendingRuleDelete.set(null);
    if (!row?.ruleId) {
      return;
    }
    this.state.deleteRule(row.ruleId).subscribe((result) => {
      if (result.ok) {
        this.snackbarService.success(this.translate.instant('RULE_DELETED'));
        return;
      }
      this.snackbarService.error(
        result.message || this.translate.instant('MARKUP_SAVE_FAILED')
      );
    });
  }
}
