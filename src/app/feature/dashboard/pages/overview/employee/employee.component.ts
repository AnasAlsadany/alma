import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { EmployeeSectionComponent } from './employee-section/employee-section.component';
import { GeographySectionComponent } from './geography-section/geography-section.component';
import { DashboardFacade } from '../../../facade/dashboard.facade';

@Component({
  selector: 'app-employee',
  standalone: true,
  imports: [EmployeeSectionComponent, GeographySectionComponent],
  templateUrl: './employee.component.html',
  styleUrl: './employee.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class EmployeeComponent {
  private readonly facade = inject(DashboardFacade);

  readonly showEmployees = computed(
    () => !!this.facade.overview()?.employees && !this.facade.isStaff(),
  );
  readonly showGeography = computed(
    () =>
      !!this.facade.overview()?.geography?.length && !this.facade.isStaff(),
  );
}
