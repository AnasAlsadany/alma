import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-selectable-card',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './selectable-card.component.html',
  styleUrl: './selectable-card.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SelectableCardComponent {
  /** Text shown on the card */
  readonly label = input.required<string>();
  /** Optional icon class or asset path (e.g. "fa-solid fa-plane" or "/assets/icons/ic_flights.svg"). */
  readonly icon = input<string | null>(null);
  /** Whether the card is in selected state */
  readonly selected = input<boolean>(false);
  /** Emitted when the card is clicked */
  readonly selectedChange = output<void>();

  onClick(): void {
    this.selectedChange.emit();
  }

  isImageIcon(icon: string): boolean {
    return icon.includes('/') || icon.endsWith('.svg') || icon.endsWith('.png');
  }
}
