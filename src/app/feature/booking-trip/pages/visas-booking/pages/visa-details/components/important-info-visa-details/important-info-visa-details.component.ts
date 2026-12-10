import { Component, input, signal, computed } from '@angular/core';
import { TranslateModule } from '@ngx-translate/core';
import type { VisaInfoGroup } from '../../../../services/models/visa-destination.models';

export type ImportantInfoGroup = VisaInfoGroup;

@Component({
  selector: 'app-important-info-visa-details',
  standalone: true,
  imports: [TranslateModule],
  templateUrl: './important-info-visa-details.component.html',
  styleUrl: './important-info-visa-details.component.css',
})
export class ImportantInfoVisaDetailsComponent {
  readonly groups = input.required<ImportantInfoGroup[]>();
  readonly sectionTitleKey = input<string>('VISAS_BOOKING.IMPORTANT_INFORMATION');
  readonly viewMoreKey = input<string>('VISAS_BOOKING.VIEW_MORE');
  readonly viewLessKey = input<string>('View Less');

  readonly expanded = signal(false);

  readonly sortedGroups = computed(() =>
    [...this.groups()].sort(
      (a, b) => (a.sort_order ?? a.id) - (b.sort_order ?? b.id),
    ),
  );

  readonly visibleGroups = computed(() => {
    const all = this.sortedGroups();
    if (this.expanded()) return all;
    return all.length > 0 ? [all[0]] : [];
  });

  toggleExpanded(): void {
    this.expanded.update((v) => !v);
  }

  bodyItems(group: ImportantInfoGroup): string[] {
    if (!group.body?.trim()) return [];
    return group.body
      .split(/\n+/)
      .map((line) => line.trim())
      .filter((line) => !!line);
  }
}
