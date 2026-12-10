export interface TabDefinition {
  readonly icon: string;
  readonly name: string;
  readonly route: string;
  /** UI roles that should not see this tab. */
  readonly hiddenForRoles?: readonly UiRole[];
}

export type UiRole = 'alma' | 'corporate' | 'staff';
