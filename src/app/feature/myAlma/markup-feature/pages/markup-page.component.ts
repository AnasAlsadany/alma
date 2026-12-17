import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  OnInit,
  computed,
  inject,
  signal,
} from '@angular/core';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { Subject, debounceTime, distinctUntilChanged } from 'rxjs';
import { PageHeadComponent } from '../../../../shared/components/page-head/page-head.component';
import { CustomBtnComponent } from '../../../../shared/components/button/custom-btn/custom-btn.component';
import { SelectInputComponent } from '../../../../shared/components/inputs/select-input/select-input.component';
import { ConfirmCardComponent } from '../../../../shared/components/cards/confirm-card/confirm-card.component';
import { SnackbarService } from '../../../../shared/components/snackbar';
import { TabsComponent } from '../../../booking-trip/shared/ui/tabs/tabs.component';
import { MarkupState } from '../state/markup.state';
import { MarkupFilterComponent } from '../components/markup-filter/markup-filter.component';
import { MarkupTableComponent } from '../components/markup-table/markup-table.component';
import type { MarkupProfile, MarkupRow, MarkupTabType } from '../models/markup.model';
import type { TableAction } from '../../../../shared/components/tables/custom-table/custom-table.component';
import { getEditRouteType } from '../utils/get-edit-route-type';

@Component({
  selector: 'app-markup-page',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    TranslateModule,
    PageHeadComponent,
    CustomBtnComponent,
    SelectInputComponent,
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
  private readonly configSearchTerm = signal('');

  readonly corporateControl = new FormControl<string>('', { nonNullable: true });
  readonly pendingProfileDelete = signal<MarkupProfile | null>(null);
  readonly pendingRuleDelete = signal<MarkupRow | null>(null);

  readonly tabs = computed(() => this.state.tabs() as string[]);
  readonly activeTabModel = computed(() => this.state.activeTab() as string);
  readonly selectedProfileId = computed(() => this.state.selectedProfile()?.id ?? null);

  readonly corporateOptions = computed(() =>
    this.state.corporates().map((corporate) => ({
      value: corporate.id,
      label: corporate.name,
    }))
  );

  readonly filteredProfiles = computed(() => {
    const term = this.configSearchTerm().trim().toLowerCase();
    const profiles = this.state.profiles();
    if (!term) {
      return profiles;
    }
    return profiles.filter((profile) => profile.name.toLowerCase().includes(term));
  });

  readonly tableActions: TableAction[] = [
    { label: '', icon: 'edit', action: () => {} },
    { label: '', icon: 'delete', skipConfirmation: true, action: () => {} },
  ];

  constructor() {
    this.corporateControl.valueChanges
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((corporateId) => {
        const corporate = this.state.corporates().find((item) => item.id === corporateId) ?? null;
        this.state.selectCorporate(corporate);
      });

    this.corporateSearch$
      .pipe(debounceTime(300), distinctUntilChanged(), takeUntilDestroyed(this.destroyRef))
      .subscribe((term) => this.state.loadCorporates(term));
  }

  ngOnInit(): void {
    this.state.loadOptions();
    this.state.loadCorporates();
  }

  onCorporateSearch(term: string): void {
    this.corporateSearch$.next(term ?? '');
  }

  onConfigSearch(term: string): void {
    this.configSearchTerm.set(term ?? '');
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
      if (!this.state.isServiceImplemented()) {
        return;
      }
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
    this.state.deleteProfile(profile);
    this.snackbarService.success(this.translate.instant('MARKUP_DELETED'));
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
    this.state.deleteRule(row.ruleId);
    this.snackbarService.success(this.translate.instant('RULE_DELETED'));
  }
}
