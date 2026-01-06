import { Component, EventEmitter, Input, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TranslateModule } from '@ngx-translate/core';
import { Classification } from '../classification.interface';
import { EmployeeService } from '../../corporate/services/employee.service';
import { SelectOption } from '../../../shared/components/inputs/select-input/select-input.component';
@Component({
  selector: 'app-view-classification',
  standalone: true,
  imports: [CommonModule, TranslateModule],
  templateUrl: './view-classification.component.html',
  styleUrls: ['./view-classification.component.css'],
})
export class ViewClassificationComponent {
  @Input() isVisible = false;
  @Input() classificationData: Classification | null = null;
  @Output() close = new EventEmitter<void>();

  employeeOptions: SelectOption[] = [];

  constructor(private employeeService: EmployeeService) {
    this.loadEmployees();
  }

  loadEmployees(): void {
    // Get all employees without classification filtering
    this.employeeService.getMyEmployees(1, 1000, { classification: null }).subscribe((employeesData: any) => {
      const employees = employeesData.data;
      this.employeeOptions = employees.map((employee: any) => ({
        value: String(employee.id), // Use user ID instead of staff_profile.id, convert to string
        label: employee.staff_profile.first_name + ' ' + employee.staff_profile.last_name,
      }));
    });
  }

  getEmployeeNames(): string[] {
    if (!this.classificationData?.users) return [];
    return this.classificationData.users.map((user: any) => {
      // If user is an object with name property, use it directly
      if (typeof user === 'object' && user.name) {
        return user.name;
      }
      // Otherwise, look up in employee options
      const employee = this.employeeOptions.find((emp) => emp.value === String(user));
      return employee ? employee.label : `User ID: ${user}`;
    });
  }

  onClose(): void {
    this.close.emit();
  }
}
