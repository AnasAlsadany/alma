import { ChangeDetectionStrategy, Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { CustomTableComponent, TableAction, TableColumn, TableConfig } from "../../../../../shared/components/tables/custom-table/custom-table.component";
import { PolicyBreackersComponent } from "./policy-breackers/policy-breackers.component";
import { SaversComponent } from "./savers/savers.component";

@Component({
  selector: 'app-employee-section',
  imports: [CommonModule, PolicyBreackersComponent, SaversComponent],
  templateUrl: './employee-section.component.html',
  styleUrl: './employee-section.component.css' ,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class EmployeeSectionComponent {
  activeTab = 'savers';

 

  setActiveTab(tab: 'savers' | 'breakers') {
    this.activeTab = tab;
  }

}
