import {
  Component,
  computed,
  inject,
  input,
  output,
  signal,
} from '@angular/core';
import { Router, ActivatedRoute } from '@angular/router';
import { CommonModule } from '@angular/common';
import { TranslateModule } from '@ngx-translate/core';
import { DialogComponent } from '../../../../shared/ui/dialog/dialog.component';
import { TrainShareDialogComponent } from '../train-share-dialog/train-share-dialog.component';
import { TrainShareItinerarDialogComponent } from '../train-share-itinerar-dialog/train-share-itinerar-dialog.component';
import { RoutingUtil } from '../../../../utils/routing.util';
import { TrainOption } from '../../services/models/train.model';
import { resolveIsInPolicy } from '../../../../utils/travel-policy.util';

interface MainTrainData {
  airline: string;
  airlineCode: string;
  departureTime: string;
  arrivalTime: string;
  departureCode: string;
  arrivalCode: string;
  duration: string;
  stops: string;
  upgradeAvailable?: boolean;
  price: number;
  category: string;
  currency: string;
  seatsLeft: number;
}

@Component({
  selector: 'app-train-main-card-list',
  standalone: true,
  imports: [
    CommonModule,
    TranslateModule,
    DialogComponent,
    TrainShareDialogComponent,
    TrainShareItinerarDialogComponent,
  ],
  templateUrl: './train-main-card-list.component.html',
  styleUrl: './train-main-card-list.component.css',
})
export class TrainMainCardListComponent {
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  private readonly routingUtil = inject(RoutingUtil);

  shareDialogOpen = signal(false);
  shareItinerarOpen = signal(false);

  train = input.required<TrainOption>();
  featured = input(false);
  compact = input(false);

  selectOption = output<string>();
  expandChange = output<boolean>();
  detailsClick = output<void>();
  bookNow = output<string>();

  expanded = signal(false);
  selectedOptionId = signal<string | null>(null);

  mainTrain = computed<MainTrainData>(() => {
    const t = this.train();
    return {
      airline: t.operator,
      airlineCode: t.code,
      departureTime: t.departureTime,
      arrivalTime: t.arrivalTime,
      departureCode: t.departureCode || t.from,
      arrivalCode: t.arrivalCode || t.to,
      duration: t.duration,
      stops: t.stops,
      upgradeAvailable: t.upgradeAvailable,
      price: t.price,
      category: t.category || '',
      currency: t.currency,
      seatsLeft: t.seatsLeft,
    };
  });

  readonly showInPolicy = computed(() => {
    const train = this.train();
    if (train.policy?.in_policy === true || train.policy?.is_in_policy === true) {
      return true;
    }
    const resolved = resolveIsInPolicy(train);
    if (resolved !== undefined) {
      return resolved;
    }
    return train.isInPolicy === true;
  });

  readonly shareTripId = computed<number | null>(() => {
    const rawId = this.train()?.id;
    const tripId = Number(rawId);
    return Number.isFinite(tripId) ? tripId : null;
  });

  options = computed(() => {
    const t = this.train();
    const selId = this.selectedOptionId();

    // Mock options based on the train data
    return [
      {
        id: `${t.id}-opt-1`,
        departureTime: t.departureTime,
        arrivalTime: t.arrivalTime,
        flightNumber: t.code,
        duration: t.duration,
        seatsLeft: t.seatsLeft,
        labels: ['Business', 'Refundable'],
        isSelected: selId === `${t.id}-opt-1`,
      },
      {
        id: `${t.id}-opt-2`,
        departureTime: t.departureTime,
        arrivalTime: t.arrivalTime,
        flightNumber: t.code,
        duration: t.duration,
        seatsLeft: Math.max(0, t.seatsLeft - 1),
        labels: ['Economy', 'Non-Refundable'],
        isSelected: selId === `${t.id}-opt-2`,
      },
    ];
  });

  onSelectOption(id: string) {
    const current = this.selectedOptionId();
    this.selectedOptionId.set(current === id ? null : id);
    this.selectOption.emit(id);
  }

  toggle() {
    this.expanded.update((v) => !v);
    this.expandChange.emit(this.expanded());
  }

  openDetails(id?: string) {
    this.detailsClick.emit();
  }

  openShareDialog() {
    this.shareDialogOpen.set(true);
  }

  goToTripDetails(id: string) {
    const targetId = id || this.train().id || 'static';
    const qp = this.route.snapshot.queryParams || {};
    void this.routingUtil.navigate(`trains/trip-details/${targetId}`, {
      queryParams: qp,
      queryParamsHandling: 'merge',
    });
  }

  openShareItinerarDialog() {
    this.shareItinerarOpen.set(true);
  }

  handleOpenShareItinerar(): void {
    this.shareDialogOpen.set(false);
    this.shareItinerarOpen.set(true);
  }
}
