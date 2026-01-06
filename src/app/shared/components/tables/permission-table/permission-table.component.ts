import { Component, Input, Output, EventEmitter, OnInit, OnChanges, SimpleChanges } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { TranslateModule } from '@ngx-translate/core';

export interface Permission {
  view: boolean;
  manage: boolean;
  delete: boolean;
}

export interface PermissionCategory {
  name: string;
  description: string;
}

export interface PermissionData {
  [key: string]: Permission;
}

export interface PermissionSection {
  title: string;
  permissions: PermissionData;
  categories: { [key: string]: PermissionCategory };
}

// New interfaces for API response
export interface ApiPermissionRole {
  id: number;
  name: string;
  guard_name: string;
  description: string | null;
  created_at: string;
  updated_at: string;
  pivot: {
    permission_id: number;
    role_id: number;
  };
}

export interface ApiPermission {
  id: number;
  name: string;
  guard_name: string;
  created_at: string;
  updated_at: string;
  category_id: number;
  sort_order: number;
  description: string | null;
  is_active: number;
  roles: ApiPermissionRole[];
}

export interface ApiPermissionCategory {
  id: number;
  name: string;
  slug: string;
  description: string;
  icon: string;
  color: string;
  sort_order: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
  permissions: ApiPermission[];
}

export interface ApiPermissionResponse {
  success: boolean;
  data: ApiPermissionCategory[];
}

export interface ApiAllPermissionsResponse {
  success: boolean;
  data: ApiPermission[];
  message: string;
}

@Component({
  selector: 'app-permission-table',
  standalone: true,
  imports: [CommonModule, FormsModule, TranslateModule],
  templateUrl: './permission-table.component.html',
  styleUrl: './permission-table.component.css'
})
export class PermissionTableComponent implements OnInit, OnChanges {
  @Input() sections: PermissionSection[] = [];
  @Input() apiCategories: ApiPermissionCategory[] = [];
  @Input() disabled: boolean = false;
  @Output() permissionsChange = new EventEmitter<PermissionSection[]>();

  ngOnInit(): void {
    // If sections are already provided (e.g., from role editing), use them
    if (this.sections.length > 0) {
      return;
    }

    // Otherwise, transform API categories to sections
    if (this.apiCategories.length > 0) {
      this.transformApiDataToSections();
    }
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['sections'] && changes['sections'].currentValue) {
      // Sections are provided directly, no need to transform
      return;
    }

    if (changes['apiCategories'] && changes['apiCategories'].currentValue) {
      if (this.apiCategories.length > 0 && this.sections.length === 0) {
        this.transformApiDataToSections();
      }
    }
  }

  onPermissionChange(sectionIndex: number, permissionKey: string, permissionType: keyof Permission): void {
    if (this.disabled) return;

    const section = this.sections[sectionIndex];
    if (section && section.permissions[permissionKey]) {
      section.permissions[permissionKey][permissionType] = !section.permissions[permissionKey][permissionType];
      this.permissionsChange.emit(this.sections);
    }
  }

  onSelectAllColumn(sectionIndex: number, permissionType: keyof Permission): void {
    if (this.disabled) return;

    const section = this.sections[sectionIndex];
    if (section) {
      const allSelected = Object.values(section.permissions).every(p => p[permissionType]);
      const newValue = !allSelected;

      Object.keys(section.permissions).forEach(key => {
        section.permissions[key][permissionType] = newValue;
      });

      this.permissionsChange.emit(this.sections);
    }
  }

  onSelectAllSection(sectionIndex: number): void {
    if (this.disabled) return;

    const section = this.sections[sectionIndex];
    if (section) {
      const allSelected = Object.values(section.permissions).every(p => p.view && p.manage && p.delete);
      const newValue = !allSelected;

      Object.keys(section.permissions).forEach(key => {
        section.permissions[key] = {
          view: newValue,
          manage: newValue,
          delete: newValue
        };
      });

      this.permissionsChange.emit(this.sections);
    }
  }

  isColumnSelected(sectionIndex: number, permissionType: keyof Permission): boolean {
    const section = this.sections[sectionIndex];
    if (!section) return false;
    return Object.values(section.permissions).every(p => p[permissionType]);
  }

  isColumnPartiallySelected(sectionIndex: number, permissionType: keyof Permission): boolean {
    const section = this.sections[sectionIndex];
    if (!section) return false;
    const permissions = Object.values(section.permissions);
    const selectedCount = permissions.filter(p => p[permissionType]).length;
    return selectedCount > 0 && selectedCount < permissions.length;
  }

  isSectionSelected(sectionIndex: number): boolean {
    const section = this.sections[sectionIndex];
    if (!section) return false;
    return Object.values(section.permissions).every(p => p.view && p.manage && p.delete);
  }

  isSectionPartiallySelected(sectionIndex: number): boolean {
    const section = this.sections[sectionIndex];
    if (!section) return false;
    const permissions = Object.values(section.permissions);
    const allSelectedCount = permissions.filter(p => p.view && p.manage && p.delete).length;
    const anySelectedCount = permissions.filter(p => p.view || p.manage || p.delete).length;
    return anySelectedCount > 0 && allSelectedCount < permissions.length;
  }

  getPermissionKeys(permissions: PermissionData): string[] {
    return Object.keys(permissions);
  }

  /**
   * Check if a permission type is available in a section
   */
  hasPermissionType(sectionIndex: number, permissionType: keyof Permission): boolean {
    const section = this.sections[sectionIndex];
    if (!section) return false;

    // Find the corresponding API category
    const apiCategory = this.apiCategories.find(cat => cat.name === section.title);
    if (!apiCategory) return false;

    // Check if any permission in this category has the specified type
    return apiCategory.permissions.some(permission => {
      const name = permission.name.toLowerCase();
      switch (permissionType) {
        case 'view':
          return name.includes('view') || name.endsWith('.view') || name === 'view' ||
                 name.startsWith('view ') || name.includes('view users') || name.includes('view profiles') ||
                 name.includes('view wallets') || name.includes('view transactions') || name.includes('view corporate') ||
                 name.includes('view staff') || name.includes('view system') || name.includes('view otp') ||
                 name.includes('view reports') || name.includes('view logs') || name.includes('view settings') ||
                 name.includes('view backup') || name.includes('view maintenance') || name.includes('view classifications');
        case 'manage':
          return name.includes('manage') || name.includes('create') || name.includes('edit') ||
                 name.includes('approve') || name.includes('reject') ||
                 name.includes('transfer') || name.includes('add-funds') ||
                 name.includes('resolve') || name.includes('modify') ||
                 name.includes('cancel') || name.includes('book') ||
                 name.startsWith('create ') || name.startsWith('edit ') || name.startsWith('manage ') ||
                 name.startsWith('approve ') || name.startsWith('generate ') || name.startsWith('export ') ||
                 name.includes('manage corporate') || name.includes('edit corporate') ||
                 name.includes('system admin') || name.includes('maintenance') ||
                 name.includes('manage logs') || name.includes('manage settings') ||
                 name.includes('manage backup') || name.includes('manage classifications');
        case 'delete':
          return name.includes('delete') || name.endsWith('.delete') || name === 'delete' ||
                 name.startsWith('delete ') || name.includes('delete classifications') ||
                 name.includes('delete logs') || name.includes('delete settings') ||
                 name.includes('delete backup') || name.includes('delete maintenance');
        default:
          return false;
      }
    });
  }


  /**
   * Convert the component's permission data back to API format
   * This can be used when saving role permissions
   */
  convertSectionsToApiPermissions(): { [categoryId: number]: number[] } {
    const result: { [categoryId: number]: number[] } = {};

    this.apiCategories.forEach(category => {
      const categorySection = this.sections.find(section => section.title === category.name);
      if (categorySection) {
        const permissionIds: number[] = [];

        Object.keys(categorySection.permissions).forEach(permissionKey => {
          const permission = categorySection.permissions[permissionKey];

          // Find matching permissions in the API data
          category.permissions.forEach(apiPermission => {
            const baseName = apiPermission.name.replace(/\.(view|manage|create|edit|delete|approve|reject|transfer|add-funds|resolve|modify|cancel|book)$/, '');
            const sanitizedKey = this.sanitizeKey(baseName);

            if (sanitizedKey === permissionKey) {
              // Check if this permission should be included based on the checkbox state
              if (apiPermission.name.includes('.view') && permission.view) {
                permissionIds.push(apiPermission.id);
              } else if ((apiPermission.name.includes('.manage') || apiPermission.name.includes('.create') || apiPermission.name.includes('.edit')) && permission.manage) {
                permissionIds.push(apiPermission.id);
              } else if (apiPermission.name.includes('.delete') && permission.delete) {
                permissionIds.push(apiPermission.id);
              } else if (apiPermission.name.includes('.approve') && permission.manage) {
                permissionIds.push(apiPermission.id);
              } else if (apiPermission.name.includes('.reject') && permission.manage) {
                permissionIds.push(apiPermission.id);
              } else if (apiPermission.name.includes('.transfer') && permission.manage) {
                permissionIds.push(apiPermission.id);
              } else if (apiPermission.name.includes('.add-funds') && permission.manage) {
                permissionIds.push(apiPermission.id);
              } else if (apiPermission.name.includes('.resolve') && permission.manage) {
                permissionIds.push(apiPermission.id);
              } else if (apiPermission.name.includes('.modify') && permission.manage) {
                permissionIds.push(apiPermission.id);
              } else if (apiPermission.name.includes('.cancel') && permission.manage) {
                permissionIds.push(apiPermission.id);
              } else if (apiPermission.name.includes('.book') && permission.manage) {
                permissionIds.push(apiPermission.id);
              }
            }
          });
        });

        if (permissionIds.length > 0) {
          result[category.id] = permissionIds;
        }
      }
    });

    return result;
  }

  private transformApiDataToSections(): void {
    if (!this.apiCategories || this.apiCategories.length === 0) {
      this.sections = [];
      return;
    }

    this.sections = this.apiCategories
      .filter(category => category.is_active && category.permissions.length > 0)
      .sort((a, b) => a.sort_order - b.sort_order)
      .map(category => {
        const permissions: PermissionData = {};
        const categories: { [key: string]: PermissionCategory } = {};

        // Group permissions by their base name (e.g., "corporate.accounts" from "corporate.accounts.view")
        const permissionGroups = this.groupPermissionsByBaseName(category.permissions);

        Object.keys(permissionGroups).forEach(groupKey => {
          const groupPermissions = permissionGroups[groupKey];
          const permissionKey = this.sanitizeKey(groupKey);

          // Initialize permissions as unchecked (false) - they will be set to true when user selects them
          // Check if this permission group has the different permission types available
          const hasViewPermission = groupPermissions.some(p => {
            const name = p.name.toLowerCase();
            return name.includes('view') || name.endsWith('.view') || name === 'view' ||
                   name.startsWith('view ') || name.includes('view users') || name.includes('view profiles') ||
                   name.includes('view wallets') || name.includes('view transactions') || name.includes('view corporate') ||
                   name.includes('view staff') || name.includes('view system') || name.includes('view otp') ||
                   name.includes('view reports') || name.includes('view logs') || name.includes('view settings') ||
                   name.includes('view backup') || name.includes('view maintenance') || name.includes('view classifications');
          });

          const hasManagePermission = groupPermissions.some(p => {
            const name = p.name.toLowerCase();
            return name.includes('manage') || name.includes('create') || name.includes('edit') ||
                   name.includes('approve') || name.includes('reject') ||
                   name.includes('transfer') || name.includes('add-funds') ||
                   name.includes('resolve') || name.includes('modify') ||
                   name.includes('cancel') || name.includes('book') ||
                   name.startsWith('create ') || name.startsWith('edit ') || name.startsWith('manage ') ||
                   name.startsWith('approve ') || name.startsWith('generate ') || name.startsWith('export ') ||
                   name.includes('manage corporate') || name.includes('edit corporate') ||
                   name.includes('system admin') || name.includes('maintenance') ||
                   name.includes('manage logs') || name.includes('manage settings') ||
                   name.includes('manage backup') || name.includes('manage classifications');
          });

          const hasDeletePermission = groupPermissions.some(p => {
            const name = p.name.toLowerCase();
            return name.includes('delete') || name.endsWith('.delete') || name === 'delete' ||
                   name.startsWith('delete ') || name.includes('delete classifications') ||
                   name.includes('delete logs') || name.includes('delete settings') ||
                   name.includes('delete backup') || name.includes('delete maintenance');
          });

          permissions[permissionKey] = {
            view: false, // Start unchecked
            manage: false, // Start unchecked
            delete: false // Start unchecked
          };

          // Get the first permission's description or use category description
          const firstPermission = groupPermissions[0];
          categories[permissionKey] = {
            name: this.formatPermissionName(groupKey),
            description: firstPermission.description || category.description
          };
        });

        return {
          title: category.name,
          permissions,
          categories
        };
      });
  }

  private groupPermissionsByBaseName(permissions: ApiPermission[]): { [key: string]: ApiPermission[] } {
    const groups: { [key: string]: ApiPermission[] } = {};

    permissions.forEach(permission => {
      let baseName: string;

      // Handle different naming conventions
      if (permission.name.includes('.')) {
        // API format: "corporate.accounts.view" or "wallet.view"
        baseName = permission.name.replace(/\.?(view|manage|create|edit|delete|approve|reject|transfer|add-funds|resolve|modify|cancel|book)$/, '');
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
    // Convert to lowercase and remove special characters for consistent matching
    return key
      .toLowerCase()
      .replace(/[^a-zA-Z0-9.]/g, '')
      .replace(/\./g, '');
  }

  private formatPermissionName(key: string): string {
    // Convert snake_case or dot notation to readable format
    return key
      .replace(/[._]/g, ' ')
      .split(' ')
      .map(word => word.charAt(0).toUpperCase() + word.slice(1))
      .join(' ');
  }

}
