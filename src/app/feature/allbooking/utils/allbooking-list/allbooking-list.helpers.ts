import { ALLBOOKING_SUPER_ADMIN_ROLE } from '../../constants/allbooking-list.constants';

export function resolveListUserRole(
  user: { role?: string } | null | undefined,
): string {
  return user?.role ?? '';
}

export function isSuperAdminRole(role: string): boolean {
  return role === ALLBOOKING_SUPER_ADMIN_ROLE;
}
