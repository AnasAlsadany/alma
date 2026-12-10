import { Component, signal, input, output } from '@angular/core';

@Component({
  selector: 'app-dialog',
  standalone: true,
  templateUrl: './dialog.component.html',
  styleUrls: ['./dialog.component.css']
})
export class DialogComponent {

  /** Input signal to control dialog visibility from parent */
  open = input<boolean>(false);

  /** Optional custom width for dialog */
  width = input<string>('480px');

  /** Optional custom height for dialog */
  height = input<string>('auto');

  /** Visual variant (e.g. cinema terms: larger radius + padding) */
  variant = input<'default' | 'cinema-terms'>('default');

  /** Output event when dialog should close */
  close = output<void>();

  /** Close dialog */
  closeDialog(): void {
    this.close.emit();
  }
}