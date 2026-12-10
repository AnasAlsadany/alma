import { Component, signal, input, output, computed, inject, effect } from '@angular/core';
import { TranslateModule } from '@ngx-translate/core';
import { TabsComponent } from '../../../../shared/ui/tabs/tabs.component';
import { TrainInformationCardComponent } from './train-information-card/train-information-card.component';
import { TrainCancellationTabComponent } from './train-cancellation-tab/train-cancellation-tab.component';
import { TrainUpgradeTabComponent } from './train-upgrade-tab/train-upgrade-tab.component';
import { TrainModificationTabComponent } from './train-modification-tab/train-modification-tab.component';
import { TrainOption } from '../../services/models/train.model';
import { TrainBookingFacade } from '../../services/state/train-booking.facade';

@Component({
  selector: 'app-train-details-drawer',
  standalone: true,
  imports: [
    TabsComponent,
    TrainInformationCardComponent,
    TrainCancellationTabComponent,
    TrainUpgradeTabComponent,
    TrainModificationTabComponent,
    TranslateModule
  ],
  templateUrl: './train-details-drawer.component.html',
  styleUrl: './train-details-drawer.component.css'
})
export class TrainDetailsDrawerComponent {
  private readonly trainBookingFacade = inject(TrainBookingFacade);

  trainInput = input<TrainOption | null>(null);
  /** When the host drawer opens, optionally jump to this tab (e.g. cancellation / modification). */
  drawerVisible = input(false);
  openTab = input<string | null>(null);
  close = output<void>();
  readonly currentTab = signal<string>('TRAIN_BOOKING.TRAIN_INFORMATION');
  readonly details = this.trainBookingFacade.selectedTripDetails;
  readonly segments = this.trainBookingFacade.flattenedSegments;
  readonly isLoading = this.trainBookingFacade.tripDetailsLoading;
  readonly error = this.trainBookingFacade.tripDetailsError;

  readonly tabs: string[] = [
    'TRAIN_BOOKING.TRAIN_INFORMATION',
    'TRAIN_BOOKING.UPGRADE',
    'TRAIN_BOOKING.CANCELLATION',
    'TRAIN_BOOKING.MODIFICATION'
  ];

  readonly displayTrain = computed(() => this.trainInput());

  constructor() {
    effect(() => {
      if (this.drawerVisible() && this.openTab()) {
        this.currentTab.set(this.openTab()!);
      }
    });
  }
}
