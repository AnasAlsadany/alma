import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  OnInit,
  inject,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { TranslateModule } from '@ngx-translate/core';
import { ChartRoundComponent } from './chart-round/chart-round.component';
import { BookingComponent } from './booking/booking.component';
import { MatricsComponent } from './matrics/matrics.component';
import { SupportComponent } from './support/support.component';
import { EmployeeComponent } from './employee/employee.component';
import { DashboardFacade } from '../../facade/dashboard.facade';

@Component({
  selector: 'app-overview',
  standalone: true,
  imports: [
    TranslateModule,
    ChartRoundComponent,
    BookingComponent,
    MatricsComponent,
    SupportComponent,
    EmployeeComponent,
  ],
  templateUrl: './overview.component.html',
  styleUrl: './overview.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class OverviewComponent implements OnInit {
  readonly facade = inject(DashboardFacade);
  private readonly destroyRef = inject(DestroyRef);

  ngOnInit(): void {
    this.facade
      .watchOverview()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe();
  }
}
