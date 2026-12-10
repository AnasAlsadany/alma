import { Component, computed, inject, input, output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TranslateModule } from '@ngx-translate/core';
import { TrainOption, TrainTripDetails } from '../../../services/models/train.model';
import { TrainBookingFacade } from '../../../services/state/train-booking.facade';

@Component({
  selector: 'app-train-upgrade-tab',
  standalone: true,
  imports: [CommonModule, TranslateModule],
  templateUrl: './train-upgrade-tab.component.html',
  styleUrl: './train-upgrade-tab.component.css'
})
export class TrainUpgradeTabComponent {
  private readonly trainBookingFacade = inject(TrainBookingFacade);

  train = input<TrainOption | null>(null);
  details = input<TrainTripDetails | null>(null);
  afterSelect = output<void>();

  readonly primaryUpgrade = computed(() => this.details()?.upgrade_options?.[0] ?? null);
  readonly currency = computed(() => this.details()?.currency ?? this.train()?.currency ?? 'SAR');

  readonly resolvedUpgradeId = computed(() => {
    const details = this.details();
    const optionId = Number(details?.upgrade_options?.[0]?.id);
    if (Number.isFinite(optionId) && optionId > 0) {
      return optionId;
    }
    const directId = Number(details?.upgrade_id);
    if (Number.isFinite(directId) && directId > 0) {
      return directId;
    }
    const availableId = Number(details?.available_upgrades?.[0]?.id);
    if (Number.isFinite(availableId) && availableId > 0) {
      return availableId;
    }
    return null;
  });

  onSelectUpgrade(): void {
    const id = this.resolvedUpgradeId();
    if (!id) {
      return;
    }
    this.trainBookingFacade.setBookingUpgrades([id]);
    this.afterSelect.emit();
  }
}
