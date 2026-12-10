import { ChangeDetectionStrategy, Component } from '@angular/core';
import { DashboardShellComponent } from '../../feature/dashboard/shell/dashboard-shell.component';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [DashboardShellComponent],
  templateUrl: './dashboard.component.html',
  styleUrl: './dashboard.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DashboardComponent {}
