import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RoleService } from '../role.service';
import { CommonModule } from '@angular/common';
import {
  CustomTableComponent,
  TableAction,
  TableColumn,
  TableConfig,
} from '../../../shared/components/tables/custom-table/custom-table.component';
import { Router } from '@angular/router';
import { NoDataComponent } from "../../../shared/components/no-data/no-data.component";
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { NoRolesComponent } from '../../../shared/svg/no-roles/no-roles.component';
import { SnackbarService } from '../../../shared/components/snackbar';
import { AuthService } from '../../Auth/auth.service';
import { ProfileService } from '../../profile/profile.service';

@Component({
  selector: 'app-role-list',
  imports: [CommonModule, CustomTableComponent, NoDataComponent, TranslateModule],
  templateUrl: './role-list.component.html',
  styleUrl: './role-list.component.css',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.Default,
})
export class RoleListComponent {
  roles: any[] = [];
  columns: TableColumn[] = [
    { key: 'name', label: 'ROLE_NAME', sortable: true, filterable: true },
  ];
  actions: TableAction[] = [
    { label: '', icon: 'edit', action: (row) => this.editRow(row) },
    { label: '', icon: 'delete', action: (row) => this.deleteRow(row) },
  ];
  config: TableConfig = {
    title: 'ROLE.ROLES',
    showSearch: true,
    showPagination: true,
    showBulkActions: false,
    showPageSizeSelector: true,
    showRowSelection: false,
    showColumnFilters: true,
  };
  constructor(
    private roleService: RoleService,
    private router: Router,
    private translate: TranslateService,
    private snackbarService: SnackbarService,
    private authService: AuthService,
    private profileService: ProfileService
  ) { }

  NoRolesComponent = NoRolesComponent;
  currentUser: any;


  ngOnInit(): void {
    this.loadRoles();
    this.currentUser = this.authService.getCurrentUser();
    if (!this.currentUser) {
      this.profileService.getProfile().subscribe({
        next: (res) => {
          this.currentUser = res.user || res;
        }
      });
    }
  }

  private loadRoles(): void {
    this.roleService.getRoles().subscribe((roles) => {
      this.roles = roles.data;
    });
  }

  onAddRole() {

    this.router.navigate([this.currentUser.role === 'super_admin' ? '/alma/role/add' : '/corporate/role/add']);
  }
  editRow(row: any) {
    this.router.navigate([this.currentUser.role === 'super_admin' ? '/alma/role/edit' : '/corporate/role/edit', row.id]);
  }
  onRowClick(row: any) {
    this.router.navigate([this.currentUser.role === 'super_admin' ? '/alma/role' : '/corporate/role', row.id]);
  }
  deleteRow(row: any) {
    this.roleService.deleteRole(row.id, row.name).subscribe({
      next: (res) => {
        this.snackbarService.success(this.translate.instant('ROLE_DELETED_SUCCESSFULLY'));
        this.loadRoles();
      },
      error: (error) => {
        this.snackbarService.error(error.error?.message || this.translate.instant('FAILED_TO_DELETE_ROLE'));
      }
    });
  }
}
