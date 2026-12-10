import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  HostListener,
  inject,
  input,
  output,
  signal,
} from '@angular/core';
import { TranslateModule } from '@ngx-translate/core';
import type { ActionMenuItem } from './action-menu.model';

@Component({
  selector: 'app-action-menu',
  standalone: true,
  imports: [TranslateModule],
  templateUrl: './action-menu.component.html',
  styleUrl: './action-menu.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ActionMenuComponent {
  private readonly elementRef = inject(ElementRef<HTMLElement>);

  readonly items = input<ActionMenuItem[]>([]);
  readonly triggerAriaLabel = input<string>('Open actions menu');

  /** Emits the full menu item so the parent can branch on .action, .label, etc. */
  readonly itemSelected = output<ActionMenuItem>();

  readonly isOpen = signal(false);

  @HostListener('document:click', ['$event'])
  onDocumentClick(event: Event): void {
    if (!this.elementRef.nativeElement.contains(event.target as Node)) {
      this.isOpen.set(false);
    }
  }

  @HostListener('document:keydown.escape')
  onEscape(): void {
    this.isOpen.set(false);
  }

  toggle(event: Event): void {
    event.preventDefault();
    event.stopPropagation();
    this.isOpen.update((v) => !v);
  }

  select(event: Event, item: ActionMenuItem): void {
    event.preventDefault();
    event.stopPropagation();
    if (item.disabled) return;
    this.itemSelected.emit(item);
    this.isOpen.set(false);
  }

  trackByAction(_index: number, item: ActionMenuItem): string {
    return item.action;
  }
}
