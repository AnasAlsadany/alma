import {
  ChangeDetectionStrategy,
  Component,
  input,
  output,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { TranslateModule } from '@ngx-translate/core';
import { getInitials } from 'shared/utils/text.util';
import { ActionMenuComponent } from 'shared/components/action-menu/action-menu.component';
import type { ActionMenuItem } from 'shared/components/action-menu/action-menu.model';
import type { Corporate } from '../../corporate/models/corporate.model';
import type { Vendor } from '../../vendors/models/vendor.model';
import type { VendorServiceCard } from '../../models/content-control.models';

export type ContentCardItem =
  | { type: 'corporate'; data: Corporate }
  | { type: 'vendor'; data: Vendor }
  | { type: 'vendor-service'; data: VendorServiceCard };

export type { ActionMenuItem };

@Component({
  selector: 'app-content-card',
  standalone: true,
  imports: [CommonModule, TranslateModule, ActionMenuComponent],
  templateUrl: './content-card.component.html',
  styleUrl: './content-card.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ContentCardComponent {
  readonly item = input.required<ContentCardItem>();
  readonly actions = input<ActionMenuItem[]>([]);

  readonly viewDetails = output<Corporate | Vendor | VendorServiceCard>();
  readonly assign = output<Corporate>();
  readonly actionSelected = output<string>();

  readonly getInitials = getInitials;

  get name(): string {
    const i = this.item();
    if (i.type === 'vendor-service') return i.data.displayName;
    if (i.type === 'corporate') return i.data.companyName ?? i.data.name;
    return i.data.vendorName;
  }

  get location(): string | undefined {
    const i = this.item();
    if (i.type === 'vendor-service') return undefined;
    if (i.type === 'corporate') return i.data.email;
    return i.data.location;
  }

  get logoUrl(): string | undefined {
    const i = this.item();
    if (i.type === 'vendor-service') return i.data.logoUrl ?? undefined;
    return i.data.logoUrl;
  }

  get isCorporate(): boolean {
    return this.item().type === 'corporate';
  }

  get showStatusDot(): boolean {
    return true;
  }

  get isActive(): boolean {
    const i = this.item();
    if (i.type === 'vendor-service') return i.data.isActive;
    if (i.type === 'corporate') return i.data.isActive;
    return i.type === 'vendor' && i.data.isActive;
  }

  onCardClick(e: Event): void {
    e.stopPropagation();
    this.viewDetails.emit(this.item().data);
  }

  onAssignClick(e: Event): void {
    e.preventDefault();
    e.stopPropagation();
    const i = this.item();
    if (i.type === 'corporate') this.assign.emit(i.data);
  }

  onActionSelected(action: ActionMenuItem): void {
    this.actionSelected.emit(action.action);
  }
}
