import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { TranslateModule } from '@ngx-translate/core';
import type { MarkupProfile } from '../../models/markup.model';

@Component({
  selector: 'app-markup-filter',
  standalone: true,
  imports: [TranslateModule],
  templateUrl: './markup-filter.component.html',
  styleUrl: './markup-filter.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MarkupFilterComponent {
  readonly configs = input.required<MarkupProfile[]>();
  readonly selectedConfigId = input<string | null>(null);
  readonly loading = input<boolean>(false);
  readonly configSelect = output<MarkupProfile>();
  readonly configDelete = output<MarkupProfile>();

  onSelectConfig(config: MarkupProfile): void {
    this.configSelect.emit(config);
  }

  onDeleteConfig(config: MarkupProfile, event: Event): void {
    event.stopPropagation();
    this.configDelete.emit(config);
  }

  trackByConfig(_index: number, config: MarkupProfile): string {
    return config.id;
  }
}
