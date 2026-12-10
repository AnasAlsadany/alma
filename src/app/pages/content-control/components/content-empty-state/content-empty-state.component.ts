import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TranslateModule } from '@ngx-translate/core';
import { NoDataComponent } from 'shared/components/no-data/no-data.component';

export type ContentEmptyVariant = 'corporate' | 'vendor';

@Component({
  selector: 'app-content-empty-state',
  standalone: true,
  imports: [CommonModule, TranslateModule, NoDataComponent],
  templateUrl: './content-empty-state.component.html',
  styleUrl: './content-empty-state.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ContentEmptyStateComponent {
  readonly variant = input<ContentEmptyVariant>('vendor');

  readonly addVendor = output<void>();
  readonly addManually = output<void>();

  get titleKey(): string {
    return this.variant() === 'corporate' ? 'CORPORAT.EMPTY.TITLE' : 'VENDORS.EMPTY.TITLE';
  }

  get descKey(): string {
    return this.variant() === 'corporate' ? 'CORPORAT.EMPTY.DESCRIPTION' : 'VENDORS.EMPTY.DESCRIPTION';
  }

  get btnTextKey(): string {
    return this.variant() === 'corporate' ? 'CORPORAT.EMPTY.ADD_VENDOR' : 'VENDORS.EMPTY.ADD_VENDOR';
  }

  get btnText2Key(): string {
    return this.variant() === 'corporate' ? 'CORPORAT.EMPTY.ADD_MANUALLY' : 'VENDORS.EMPTY.ADD_MANUALLY';
  }
}
