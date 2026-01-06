import { NgClass } from '@angular/common';
import { Component, input, Input, model, Output } from '@angular/core';

@Component({
  selector: 'app-drawer',
  imports: [NgClass],
  templateUrl: './drawer.component.html',
  styleUrl: './drawer.component.css',
  host: {
    '[style.--drawer-width]': 'width()'
  }
})
export class DrawerComponent {
 // 'model' creates a writable signal that supports 2-way binding [(visible)]
  readonly visible = model.required<boolean>();
  readonly header = input<string>('');
  readonly styleClass = input<string>('');
  readonly width = input<string>('400px');

  close(): void {
    this.visible.set(false);
  }

  onPanelClick(event: MouseEvent): void {
    event.stopPropagation();
  }
}
