import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class EmployeeSelectionService {
  private selectedEmployeesSubject = new BehaviorSubject<Set<any>>(new Set());
  public selectedEmployees$ = this.selectedEmployeesSubject.asObservable();

  updateSelection(selectedEmployees: Set<any>): void {
    this.selectedEmployeesSubject.next(selectedEmployees);
  }

  getCurrentSelection(): Set<any> {
    return this.selectedEmployeesSubject.value;
  }
}
