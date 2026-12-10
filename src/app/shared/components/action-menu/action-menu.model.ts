export interface ActionMenuItem {
  /** Unique key emitted when the item is selected. */
  action: string;
  /** Display text. */
  label: string;
  /** Any icon class string, e.g. "fa-solid fa-pencil" or "bi bi-pencil". */
  icon?: string;
  /** Renders the item in a destructive/red style. */
  danger?: boolean;
  /** Prevents interaction and greys out the item. */
  disabled?: boolean;
}
