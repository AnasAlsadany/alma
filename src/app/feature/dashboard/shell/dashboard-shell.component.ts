import {
  ChangeDetectionStrategy,
  Component,
  OnInit,
  inject,
} from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { TranslateModule } from '@ngx-translate/core';
import { PageHeadComponent } from 'shared/components/page-head/page-head.component';
import { DashboardFiltersComponent } from '../ui/filters/dashboard-filters.component';
import { DashboardNavComponent } from '../ui/nav/dashboard-nav.component';
import { DashboardSearchComponent } from '../ui/search/dashboard-search.component';
import { DashboardFacade } from '../facade/dashboard.facade';

@Component({
  selector: 'app-dashboard-feature',
  standalone: true,
  imports: [
    PageHeadComponent,
    TranslateModule,
    RouterOutlet,
    DashboardFiltersComponent,
    DashboardNavComponent,
    DashboardSearchComponent,
  ],
  templateUrl: './dashboard-shell.component.html',
  styleUrl: './dashboard-shell.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DashboardShellComponent implements OnInit {
  private readonly facade = inject(DashboardFacade);

  ngOnInit(): void {
    this.facade.init();
  }
}
