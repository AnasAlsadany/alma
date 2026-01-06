import { Component } from '@angular/core';
import { EmployeeSectionComponent } from "./employee-section/employee-section.component";
import { GeographySectionComponent } from "./geography-section/geography-section.component";

@Component({
  selector: 'app-employee',
  imports: [EmployeeSectionComponent, GeographySectionComponent],
  templateUrl: './employee.component.html',
  styleUrl: './employee.component.css'
})
export class EmployeeComponent {

}
