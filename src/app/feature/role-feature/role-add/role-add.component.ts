import {
  Component,
  EventEmitter,
  Input,
  Output,
  OnChanges,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  PermissionSection,
  PermissionTableComponent,
  ApiPermissionCategory,
  PermissionData,
  PermissionCategory,
} from '../../../shared/components/tables/permission-table/permission-table.component';
import { RoleService } from '../role.service';
import {
  FormBuilder,
  FormGroup,
  Validators,
  ReactiveFormsModule,
} from '@angular/forms';
import { InputTextComponent } from '../../../shared/components/inputs/input-text/input-text.component';
import { ActivatedRoute, Router } from '@angular/router';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { SnackbarService } from '../../../shared/components/snackbar';
import { AuthService } from '../../Auth/auth.service';
import { ProfileService } from '../../profile/profile.service';

@Component({
  selector: 'app-role-add',
  imports: [
    CommonModule,
    ReactiveFormsModule,
    PermissionTableComponent,
    InputTextComponent,
    TranslateModule,
  ],
  templateUrl: './role-add.component.html',
  styleUrl: './role-add.component.css',
})
export class RoleAddComponent implements OnChanges {
  @Input() disabled: boolean = false;
  sections: PermissionSection[] = [];
  apiCategories: ApiPermissionCategory[] = [];
  roleForm: FormGroup;
  @Output() role = new EventEmitter<any>();
  currentUser: any;
  isEditMode: boolean = false;
  private currentRoleId: number | null = null;
  private originalRoleName: string = '';
  private pendingRolePermissions: any[] | null = null;
  constructor(
    private roleService: RoleService,
    private fb: FormBuilder,
    private route: ActivatedRoute,
    private router: Router,
    private snackbarService: SnackbarService,
    private translate: TranslateService,
    private authService: AuthService,
    private profileService: ProfileService
  ) {
    this.roleForm = this.fb.group({
      roleName: ['', Validators.required],
    });
  }

  ngOnChanges() {
    if (this.disabled) {
      this.roleForm.disable();
    } else {
      this.roleForm.enable();
    }
  }
  ngOnInit(): void {
    this.currentUser = this.authService.getCurrentUser();
    if (!this.currentUser) {
      this.profileService.getProfile().subscribe({
        next: (res) => {
          this.currentUser = res.user || res;
        }
      });
    }

    const roleId = this.route.snapshot.params['id'];
    this.loadPermissionCategories();
    if (roleId) {
      this.isEditMode = true;
      this.currentRoleId = parseInt(roleId);
      this.loadExistingRole(parseInt(roleId));
    }
  }

  private loadPermissionCategories(): void {
    this.roleService.getPermissionCategories().subscribe({
      next: (response: any) => {
        if (response && response.success) {
          this.apiCategories = response.data;
          // If we have pending role permissions, apply them now that categories are loaded
          if (this.pendingRolePermissions) {
            this.applyExistingPermissions(this.pendingRolePermissions);
            this.pendingRolePermissions = null;
          }
        }
      },
      error: (error: any) => {
        console.warn(this.translate.instant('FAILED_TO_LOAD_PERMISSION_CATEGORIES'), error);
      },
    });
  }

  private loadExistingRole(roleId: number): void {
    this.roleService.getRoles().subscribe({
      next: (response: any) => {
        if (response && response.data) {
          const role = response.data.find((r: any) => r.id === roleId);
          if (role) {
            this.originalRoleName = role.name; // Store the original role name
            this.roleForm.patchValue({ roleName: role.name });
            this.role.emit(role);
            this.applyExistingPermissions(role.permissions);
          }
        }
      },
      error: (error: any) => {
        this.snackbarService.error(this.translate.instant('FAILED_TO_LOAD_ROLE') + ': ' + error);
      },
    });
  }

  private applyExistingPermissions(rolePermissions: any[]): void {
    if (this.apiCategories.length === 0) {
      // Store permissions to apply when categories are loaded
      this.pendingRolePermissions = rolePermissions;
      return;
    }

    // Clear pending permissions since we're applying them now
    this.pendingRolePermissions = null;

    // Create a set of permission names that are assigned to this role
    // Handle both array of strings and array of objects with 'name' property
    const assignedPermissionNames = new Set(
      rolePermissions.map((p) => (typeof p === 'string' ? p : p.name))
    );

    // Transform API data to sections and mark assigned permissions
    const newSections = this.apiCategories
      .filter(
        (category) => category.is_active && category.permissions.length > 0
      )
      .sort((a, b) => a.sort_order - b.sort_order)
      .map((category) => {
        const permissions: PermissionData = {};
        const categories: { [key: string]: PermissionCategory } = {};

        // Group permissions by their base name
        const permissionGroups = this.groupPermissionsByBaseName(
          category.permissions
        );

        Object.keys(permissionGroups).forEach((groupKey) => {
          const groupPermissions = permissionGroups[groupKey];
          const permissionKey = this.sanitizeKey(groupKey);

          // Check which permissions are assigned to this role
          const hasViewPermission = groupPermissions.some((p) => {
            if (!assignedPermissionNames.has(p.name)) return false;
            const name = p.name.toLowerCase();
            return this.isViewPermission(name);
          });

          const hasManagePermission = groupPermissions.some((p) => {
            if (!assignedPermissionNames.has(p.name)) return false;
            const name = p.name.toLowerCase();
            return this.isManagePermission(name);
          });

          const hasDeletePermission = groupPermissions.some((p) => {
            if (!assignedPermissionNames.has(p.name)) return false;
            const name = p.name.toLowerCase();
            return this.isDeletePermission(name);
          });

          permissions[permissionKey] = {
            view: hasViewPermission,
            manage: hasManagePermission,
            delete: hasDeletePermission,
          };

          // Get the first permission's description or use category description
          const firstPermission = groupPermissions[0];
          categories[permissionKey] = {
            name: this.formatPermissionName(groupKey),
            description: firstPermission.description || category.description,
          };
        });

        return {
          title: category.name,
          permissions,
          categories,
        };
      });

    // Assign new array to trigger change detection
    this.sections = newSections;
  }

  private groupPermissionsByBaseName(permissions: any[]): {
    [key: string]: any[];
  } {
    const groups: { [key: string]: any[] } = {};

    permissions.forEach((permission) => {
      let baseName: string;

      // Handle different naming conventions
      if (permission.name.includes('.')) {
        // API format: "corporate.accounts.view" or "wallet.view"
        baseName = permission.name.replace(
          /\.?(view|manage|create|edit|delete|approve|reject|transfer|add-funds|resolve|modify|cancel|book)$/,
          ''
        );
      } else {
        // Predefined format: "view users", "create users", "edit users"
        const parts = permission.name.split(' ');
        if (parts.length >= 2) {
          // Remove the action word (first word) and join the rest
          baseName = parts.slice(1).join(' ');
        } else {
          baseName = permission.name;
        }
      }

      if (!groups[baseName]) {
        groups[baseName] = [];
      }
      groups[baseName].push(permission);
    });

    return groups;
  }

  private sanitizeKey(key: string): string {
    return key.replace(/[^a-zA-Z0-9]/g, '').toLowerCase();
  }

  private formatPermissionName(key: string): string {
    return key
      .split('.')
      .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
      .join(' ');
  }

  onSubmit() {
    if (this.roleForm.valid) {
      const permissions = this.convertSectionsToPermissions();

      const roleData = {
        name: this.roleForm.value.roleName,
        permissions: permissions,
      };

      if (this.isEditMode && this.currentRoleId) {
        this.roleService.updateRole(this.currentRoleId, this.originalRoleName, roleData).subscribe({
          next: (updatedRole) => {
            this.snackbarService.success(this.translate.instant('ROLE_UPDATED_SUCCESSFULLY'));
            this.router.navigate([this.currentUser.role === 'super_admin' ? '/alma/role' : '/corporate/role']);
          },
          error: (error) => {
            this.snackbarService.error(error.error.message || this.translate.instant('FAILED_TO_CREATE_ROLE'));
          },
        });
      } else {
        this.roleService.createRole(roleData).subscribe({
          next: (newRole) => {
            this.roleForm.reset();
            this.snackbarService.success(this.translate.instant('ROLE_CREATED_SUCCESSFULLY'));
            this.router.navigate([this.currentUser.role === 'super_admin' ? '/alma/role' : '/corporate/role']);
          },
          error: (error) => {
            this.snackbarService.error(error.error.message || this.translate.instant('FAILED_TO_CREATE_ROLE'));
          },
        });
      }
    } else {
      this.roleForm.markAllAsTouched();
    }
  }

  private convertSectionsToPermissions() {
    const permissionNames: string[] = [];

    this.apiCategories.forEach((category) => {
      const categorySection = this.sections.find(
        (section) => section.title === category.name
      );
      if (categorySection) {
        Object.keys(categorySection.permissions).forEach((permissionKey) => {
          const permission = categorySection.permissions[permissionKey];

          category.permissions.forEach((apiPermission) => {
            let baseName: string;

            if (apiPermission.name.includes('.')) {
              // API format: "corporate.accounts.view" or "wallet.view"
              baseName = apiPermission.name.replace(
                /\.?(view|manage|create|edit|delete|approve|reject|transfer|add-funds|resolve|modify|cancel|book)$/,
                ''
              );
            } else {
              const parts = apiPermission.name.split(' ');
              if (parts.length >= 2) {
                baseName = parts.slice(1).join(' ');
              } else {
                baseName = apiPermission.name;
              }
            }

            const sanitizedKey = this.sanitizeKey(baseName);

            if (sanitizedKey === permissionKey) {
              const name = apiPermission.name.toLowerCase();

              // Check for view permissions
              if (permission.view && this.isViewPermission(name)) {
                permissionNames.push(apiPermission.name);
              }

              // Check for manage permissions
              if (permission.manage && this.isManagePermission(name)) {
                permissionNames.push(apiPermission.name);
              }

              // Check for delete permissions
              if (permission.delete && this.isDeletePermission(name)) {
                permissionNames.push(apiPermission.name);
              }
            }
          });
        });
      }
    });

    return permissionNames;
  }

  private isViewPermission(name: string): boolean {
    return (
      name.includes('view') ||
      name.endsWith('.view') ||
      name === 'view' ||
      name.startsWith('view ') ||
      name.includes('view users') ||
      name.includes('view profiles') ||
      name.includes('view wallets') ||
      name.includes('view transactions') ||
      name.includes('view corporate') ||
      name.includes('view staff') ||
      name.includes('view system') ||
      name.includes('view otp') ||
      name.includes('view reports') ||
      name.includes('view logs') ||
      name.includes('view settings') ||
      name.includes('view backup') ||
      name.includes('view maintenance') ||
      name.includes('view classifications')
    );
  }

  private isManagePermission(name: string): boolean {
    return (
      name.includes('manage') ||
      name.includes('create') ||
      name.includes('edit') ||
      name.includes('approve') ||
      name.includes('reject') ||
      name.includes('transfer') ||
      name.includes('add-funds') ||
      name.includes('resolve') ||
      name.includes('modify') ||
      name.includes('cancel') ||
      name.includes('book') ||
      name.startsWith('create ') ||
      name.startsWith('edit ') ||
      name.startsWith('manage ') ||
      name.startsWith('approve ') ||
      name.startsWith('generate ') ||
      name.startsWith('export ') ||
      name.includes('manage corporate') ||
      name.includes('edit corporate') ||
      name.includes('system admin') ||
      name.includes('maintenance') ||
      name.includes('manage logs') ||
      name.includes('manage settings') ||
      name.includes('manage backup') ||
      name.includes('manage classifications')
    );
  }

  private isDeletePermission(name: string): boolean {
    return (
      name.includes('delete') ||
      name.endsWith('.delete') ||
      name === 'delete' ||
      name.startsWith('delete ') ||
      name.includes('delete classifications') ||
      name.includes('delete logs') ||
      name.includes('delete settings') ||
      name.includes('delete backup') ||
      name.includes('delete maintenance')
    );
  }

  onPermissionsChange(updatedSections: PermissionSection[]) {
    this.sections = updatedSections;
  }

  onCancel() {
    this.router.navigate([this.currentUser.role === 'super_admin' ? '/alma/role' : '/corporate/role']);
  }
}
