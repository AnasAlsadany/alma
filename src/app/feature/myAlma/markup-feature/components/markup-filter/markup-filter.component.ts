import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { FormsModule } from '@angular/forms';
import type { MarkupConfig } from '../../models/markup.model';
import { SelectableCardComponent } from 'shared/components/selectable-card/selectable-card.component';

@Component({
  selector: 'app-markup-filter',
  standalone: true,
  imports: [FormsModule, SelectableCardComponent],
  templateUrl: './markup-filter.component.html',
  styleUrl: './markup-filter.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MarkupFilterComponent {
  readonly configs = input.required<MarkupConfig[]>();
  readonly selectedConfigId = input<string | null>(null);
  readonly searchTerm = input<string>('');
  readonly searchPlaceholder = input<string>('Search configuration...');
  readonly loading = input<boolean>(false);
  readonly configSelect = output<MarkupConfig>();
  readonly searchChange = output<string>();

  onSearchInput(event: Event): void {
    const value = (event.target as HTMLInputElement)?.value ?? '';
    this.searchChange.emit(value);
  }

  onSelectConfig(config: MarkupConfig): void {
    this.configSelect.emit(config);
  }

  trackByConfig(_index: number, config: MarkupConfig): string {
    return config.id;
  }
}
