import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  HostListener,
  effect,
  inject,
  signal,
  OnInit,
  ViewChild,
  computed,
} from '@angular/core';
import { Router } from '@angular/router';
import { TranslateModule } from '@ngx-translate/core';
import { PageHeadComponent } from '../../../../shared/components/page-head/page-head.component';
import { CustomBtnComponent } from '../../../../shared/components/button/custom-btn/custom-btn.component';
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
  readonly state = inject(MarkupState);

  readonly corporateTerm = signal('');
  readonly corporateOpen = signal(false);
  readonly corporateResults = computed(() =>
    this.corporateOpen() ? this.state.corporates() : []
  );
  private corporateOpenedAt = 0;

  @ViewChild('corporatePicker')
  private corporatePicker?: ElementRef<HTMLElement>;

  readonly activeTabModel = signal<MarkupTabType>('FLIGHT');
  readonly tabs = computed(() => this.state.tabs() as string[]);
  readonly selectedProfileId = computed(() => this.state.selectedProfile()?.id ?? null);
  readonly tableActions: TableAction[] = [
    { icon: 'edit', label: '', action: () => {} },
    { icon: 'delete', label: '', action: () => {}, skipConfirmation: false },
  ];

  private readonly syncActiveTabFromState = effect(() => {
    this.activeTabModel.set(this.state.activeTab());
  });

  private readonly syncActiveTabToState = effect(() => {
    const tab = this.activeTabModel();
    this.state.setActiveTab(tab);
  });

  ngOnInit(): void {
    this.state.loadOptions();
    this.state.loadCorporates();
  }

  openCorporatePicker(event?: Event): void {
    event?.stopPropagation();
    if (!this.corporateOpen()) {
      this.corporateOpenedAt = Date.now();
      this.corporateOpen.set(true);
    }
    if (!this.state.corporates().length) {
      this.state.loadCorporates(this.corporateTerm().trim());
    }
  }

  onCorporateSearchInput(event: Event): void {
    const term = (event.target as HTMLInputElement)?.value ?? '';
    this.corporateTerm.set(term);
    this.openCorporatePicker();
    this.state.loadCorporates(term.trim());
  }

  onPickCorporate(corporate: MarkupCorporate): void {
    this.corporateTerm.set('');
    this.corporateOpen.set(false);
    this.state.setSelectedCorporate(corporate);
    this.state.loadCorporates();
  }

  @HostListener('document:click', ['$event'])
  onDocumentClick(event: MouseEvent): void {
    if (!this.corporateOpen() || Date.now() - this.corporateOpenedAt < 250) {
      return;
    }
    const target = event.target as Node | null;
    if (target && !this.corporatePicker?.nativeElement.contains(target)) {
      this.corporateOpen.set(false);
    }
  }

  onAddMarkup(): void {
    this.router.navigate(['/alma/markup/add']);
  }

  onConfigSelect(profile: MarkupProfile): void {
    this.state.selectProfile(profile);
  }

  onSearchChange(_value: string): void {}

  onRowAction(event: { action: TableAction; row: MarkupRow }): void {
    const { action, row } = event;
    if (action.icon === 'edit') {
      const type = getEditRouteType(this.state.activeTab());
      this.router.navigate(['/alma/markup/edit', type, row.id]);
    } else if (action.icon === 'delete') {}
  }
}
