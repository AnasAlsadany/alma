import {
  Component,
  Input,
  ChangeDetectionStrategy,
  computed,
  inject,
  signal,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { AdminComponent } from './admin/admin.component';
import { CorporateComponent } from './corporate/corporate.component';
import { ClientComponent } from './client/client.component';
import { IUser } from '../../../../../config/auth-config.model';
import { DelegatedAccessService } from '../../../../../feature/delegated-access/delegated-access.service';

@Component({
  selector: 'app-navigation-bar',
  standalone: true,
  imports: [CommonModule, AdminComponent, CorporateComponent, ClientComponent],
  templateUrl: './navigation-bar.component.html',
  styleUrl: './navigation-bar.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class NavigationBarComponent {
  private readonly delegated = inject(DelegatedAccessService);
  private _user = signal<IUser | null>(null);

  @Input()
  set user(value: IUser | null) {
    this._user.set(value);
  }
  get user(): IUser | null {
    return this._user();
  }

  // Computed signals for role checks - avoid function calls in template
  isAdmin = computed(() => this._user()?.role === 'super_admin');
  isCorporate = computed(() => this._user()?.role === 'corporate_admin' || this.delegated.managesCorporate());
  isStaff = computed(() => this._user()?.role === 'employee' && !this.delegated.managesCorporate());
}
