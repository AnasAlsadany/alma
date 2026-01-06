import { Component, ChangeDetectionStrategy } from '@angular/core';
import { ChartRoundComponent } from './chart-round/chart-round.component';
import { BookingComponent } from "./booking/booking.component";
import { MatricsComponent } from "./matrics/matrics.component";
import { SupportComponent } from "./support/support.component";
import { EmployeeComponent } from "./employee/employee.component";


@Component({
  selector: 'app-overview',
  standalone: true,
  imports: [ChartRoundComponent, BookingComponent, MatricsComponent, SupportComponent, EmployeeComponent],
  templateUrl: './overview.component.html',
  styleUrl: './overview.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class OverviewComponent {

 }
