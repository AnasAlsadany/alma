import { Component, ChangeDetectionStrategy, input, model } from '@angular/core';
import { TranslateModule } from '@ngx-translate/core';

@Component({
  selector: 'app-tabs',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div
      class="tabs-container"
      [class.tabs-underline]="variant() === 'underline'"
      role="tablist"
    >
      @for (tab of tabs(); track tab) {
        <button
          type="button"
          class="tab-item"
          [class.active]="activeTab() === tab"
          (click)="selectTab(tab)"
          role="tab"
          [attr.aria-selected]="activeTab() === tab"
        >
          {{ tab | translate }}
        </button>
      }
    </div>
  `,
  imports: [TranslateModule],
  styleUrl: './tabs.component.css',
})
export class TabsComponent {
  readonly tabs = input.required<string[]>();
  readonly activeTab = model.required<string>();
  /** 'pill' (default) keeps the existing look; 'underline' renders a line-style tab bar. */
  readonly variant = input<'pill' | 'underline'>('pill');

  selectTab(tab: string): void {
    this.activeTab.set(tab);
  }
}