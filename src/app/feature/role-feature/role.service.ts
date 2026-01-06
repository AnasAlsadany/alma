import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable, of, BehaviorSubject } from 'rxjs';
import { tap } from 'rxjs/operators';
import { environment } from '../../../environments/environment.development';

export interface Role {
  id: number;
  name: string;
  description?: string;
  permissions: {
    platform: {
      [key: string]: { view: boolean; manage: boolean; delete: boolean };
    };
    service: {
      [key: string]: { view: boolean; manage: boolean; delete: boolean };
    };
  };
}

@Injectable({
  providedIn: 'root',
})
export class RoleService {
  private rolesSubject = new BehaviorSubject<Role[]>([]);
  public roles$ = this.rolesSubject.asObservable();
  private readonly API_BASE_URL = `${environment.API_URL}/api`;

  constructor(private http: HttpClient) {}

  getRoles(): Observable<any> {
    return this.http.get<any>(`${this.API_BASE_URL}/roles`).pipe(
      tap((data) => {
        const allroles = data.data;
         (allroles);
        this.rolesSubject.next(allroles);
      })
    );
  }

  getRoleById(id: number): Observable<Role | undefined> {
    return new Observable((observer) => {
      const roles = this.rolesSubject.value;
      const role = roles.find((r) => r.id === id);
      observer.next(role);
      observer.complete();
    });
  }

  createRole(roleData: {
    name: string;
    description?: string;
    permissions?: any;
  }): Observable<Role> {
    return this.http.post<Role>(`${this.API_BASE_URL}/roles`, roleData);
  }

  updateRole(id: number, originalRoleName: string, roleData: {
    name: string;
    description?: string;
    permissions?: any;
  }): Observable<any> {
    // Send the original (old) role name in the API route
    // Send the new role name in the roleData body (as name parameter)
    return this.http.put<any>(`${this.API_BASE_URL}/roles/${originalRoleName}`, roleData);
  }

  deleteRole(id: number , name: string): Observable<any> {
    return this.http.delete<any>(`${this.API_BASE_URL}/roles/${name}`);
  }

  getPermissionCategories(): Observable<any> {
    return this.http.get<any>(`${this.API_BASE_URL}/permission-categories`);
  }

  /**
   * Fetch all permissions with their role assignments
   * This endpoint returns detailed information about each permission including which roles have it assigned
   */
  getAllPermissions(): Observable<any> {
    return this.http.get<any>(`${this.API_BASE_URL}/permissions`);
  }

  /**
   * Get permissions assigned to a specific role
   * @param roleId - The ID of the role
   */
  getRolePermissions(roleId: number): Observable<any> {
    return this.http.get<any>(`${this.API_BASE_URL}/roles/${roleId}/permissions`);
  }

  /**
   * Assign permissions to a role
   * @param roleId - The ID of the role
   * @param permissionIds - Array of permission IDs to assign
   */
  assignPermissionsToRole(roleId: number, permissionIds: number[]): Observable<any> {
    return this.http.post<any>(`${this.API_BASE_URL}/roles/${roleId}/permissions`, {
      permission_ids: permissionIds
    });
  }

  /**
   * Remove permissions from a role
   * @param roleId - The ID of the role
   * @param permissionIds - Array of permission IDs to remove
   */
  removePermissionsFromRole(roleId: number, permissionIds: number[]): Observable<any> {
    return this.http.delete<any>(`${this.API_BASE_URL}/roles/${roleId}/permissions`, {
      body: { permission_ids: permissionIds }
    });
  }

}
