import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { TranslateModule } from '@ngx-translate/core';
import { PolicyBreackersComponent } from './policy-breackers/policy-breackers.component';
import { SaversComponent } from './savers/savers.component';

type EmployeeTab = 'savers' | 'breakers';

@Component({
  selector: 'app-employee-section',
  imports: [PolicyBreackersComponent, SaversComponent, TranslateModule],
  templateUrl: './employee-section.component.html',
  styleUrl: './employee-section.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class EmployeeSectionComponent {
  readonly activeTab = signal<EmployeeTab>('savers');

  setActiveTab(tab: EmployeeTab): void {
    this.activeTab.set(tab);
  }
}
