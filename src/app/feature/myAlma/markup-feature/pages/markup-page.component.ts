import {
  ChangeDetectionStrategy,
  Component,
  effect,
  inject,
  signal,
  OnInit,
} from '@angular/core';
import { Router } from '@angular/router';
import { TranslateModule } from '@ngx-translate/core';
import { PageHeadComponent } from '../../../../shared/components/page-head/page-head.component';
import { CustomBtnComponent } from '../../../../shared/components/button/custom-btn/custom-btn.component';
import { TabsComponent } from '../../../booking-trip/shared/ui/tabs/tabs.component';
import { MarkupState, MARKUP_TABS } from '../state/markup.state';
import { MarkupFilterComponent } from '../components/markup-filter/markup-filter.component';
import { MarkupTableComponent } from '../components/markup-table/markup-table.component';
import type { MarkupConfig, MarkupRow, MarkupTabType } from '../models/markup.model';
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
  readonly state = inject(MarkupState);

  readonly activeTabModel = signal<MarkupTabType>('FLIGHT');
  readonly tabs = MARKUP_TABS;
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
    this.state.loadConfigs();
  }

  onAddMarkup(): void {
    this.router.navigate(['/alma/markup/add']);
  }

  onConfigSelect(config: MarkupConfig): void {
    this.state.setSelectedConfig(config);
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
