import { Component, ChangeDetectionStrategy, ViewChild, input, inject, computed } from '@angular/core';

import {
  ApprovalWalletCardComponent,
  BookingFareCardComponent,
  BookingRulesCardComponent,
  BudgetPaymentCardComponent,
  SectorsPolicyCardComponent,
} from '../../../../components';
import { AddTravelPolicyStateService } from '../../../../add-travel-policy-state.service';
import {
  mapLtaFieldsToSectorsPreset,
  type FlightDistanceTabFormValue,
} from '../../../../../services/utils';

export type FlightDistanceScopeKey = 'short_haul' | 'long_haul';

@Component({
  selector: 'app-flight-policy-distance-form',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    BookingFareCardComponent,
    BookingRulesCardComponent,
    BudgetPaymentCardComponent,
    ApprovalWalletCardComponent,
    SectorsPolicyCardComponent,
  ],
  templateUrl: './flight-policy-distance-form.component.html',
})
export class FlightPolicyDistanceFormComponent {
  protected readonly state = inject(AddTravelPolicyStateService);

  readonly scopeKey = input.required<FlightDistanceScopeKey>();
  readonly isLTA = input<boolean>(false);

  protected readonly scopePreset = computed(() => this.state.getFlightScopePreset(this.scopeKey()));

  readonly sectorsPreset = computed(() =>
    mapLtaFieldsToSectorsPreset(this.scopePreset()),
  );

  @ViewChild(BookingFareCardComponent) private bookingFareCard!: BookingFareCardComponent;
  @ViewChild(BookingRulesCardComponent) private bookingRulesCard!: BookingRulesCardComponent;
  @ViewChild(BudgetPaymentCardComponent) private budgetPaymentCard!: BudgetPaymentCardComponent;
  @ViewChild(ApprovalWalletCardComponent) private approvalWalletCard!: ApprovalWalletCardComponent;
  @ViewChild(SectorsPolicyCardComponent) private sectorsPolicyCard?: SectorsPolicyCardComponent;

  getTabFormValue(): FlightDistanceTabFormValue {
    return {
      bookingFare: this.bookingFareCard?.getFormValue() as unknown as FlightDistanceTabFormValue['bookingFare'],
      bookingRules: this.bookingRulesCard?.getFormValue() as unknown as FlightDistanceTabFormValue['bookingRules'],
      budgetPayment: this.budgetPaymentCard?.getFormValue() as unknown as FlightDistanceTabFormValue['budgetPayment'],
      approvalWallet: this.approvalWalletCard?.getFormValue() as unknown as FlightDistanceTabFormValue['approvalWallet'],
      sectorsPolicy: this.sectorsPolicyCard?.getFormValue() as unknown as FlightDistanceTabFormValue['sectorsPolicy'],
    };
  }
}
