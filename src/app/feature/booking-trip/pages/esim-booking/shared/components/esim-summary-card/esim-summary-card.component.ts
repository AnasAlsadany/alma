import { ChangeDetectionStrategy, Component, computed, input, output, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TranslateModule } from '@ngx-translate/core';
import { DialogComponent } from 'src/app/feature/booking-trip/shared/ui/dialog/dialog.component';
import { EsimPlan } from '../../models/esim-plan.model';
import { Destination, EsimPlanSummary, EsimProduct } from '../../models/esim-catalog.model';
import {
  esimFlagUrl,
  formatEsimCoverage,
  formatEsimDataAllowance,
  formatEsimValidity,
  resolveEsimI18nToken,
} from '../../utils/esim-format.util';
import { resolveEsimInPolicy } from '../../utils/esim-policy.util';

interface EsimSummaryView {
  flag: string | null;
  countryName: string;
  validity: string;
  data: string;
  coverage: string;
  isRefundable: boolean;
  isInPolicy: boolean;
}

export interface EsimSupportedCountryView {
  name: string;
  image: string | null;
}

@Component({
  selector: 'app-esim-summary-card',
  standalone: true,
  imports: [CommonModule, TranslateModule, DialogComponent],
  templateUrl: './esim-summary-card.component.html',
  styleUrl: './esim-summary-card.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class EsimSummaryCardComponent {
  readonly plan = input<EsimPlan | null>(null);

  readonly apiPlan = input<EsimPlanSummary | null>(null);

  readonly apiProduct = input<EsimProduct | null>(null);

  readonly inPolicyOverride = input<boolean | null>(null);

  readonly destination = input<Destination | null>(null);
  readonly providerName = input<string>('');
  readonly supportedCountriesCount = input<number | null>(null);

  readonly supportedCountries = input<EsimSupportedCountryView[]>([]);

  readonly showEditButton = input<boolean>(true);
  readonly editClick = output<void>();

  readonly coverageClickable = input<boolean>(false);
  readonly coverageClick = output<void>();
  readonly groundService = input<boolean>(false);

  readonly supportedCountriesModalOpen = signal(false);

  readonly view = computed<EsimSummaryView | null>(() => {
    const apiPlan = this.apiPlan();
    if (apiPlan) {
      const destination = this.destination();
      const supportedFlag =
        this.supportedCountries().find((country) => !!country.image)?.image ??
        null;
      return {
        flag: esimFlagUrl(destination) ?? supportedFlag,
        countryName: destination?.name ?? '',
        validity: formatEsimValidity(apiPlan),
        data: formatEsimDataAllowance(apiPlan),
        coverage: formatEsimCoverage(this.supportedCountriesCount()),
        isRefundable: apiPlan.is_refundable,
        isInPolicy: this.resolveApiInPolicy(apiPlan),
      };
    }

    const legacy = this.plan();
    if (legacy) {
      return {
        flag: legacy.country.image,
        countryName: legacy.country.name,
        validity: legacy.validity,
        data: legacy.data,
        coverage: legacy.coverage,
        isRefundable: legacy.isRefundable,
        isInPolicy: legacy.isInPolicy,
      };
    }

    return null;
  });

  onCoverageClick(): void {
    this.coverageClick.emit();
    if (!this.coverageClickable()) {
      return;
    }
    this.supportedCountriesModalOpen.set(true);
  }

  closeSupportedCountriesModal(): void {
    this.supportedCountriesModalOpen.set(false);
  }

  readonly resolveI18n = resolveEsimI18nToken;

  private resolveApiInPolicy(apiPlan: EsimPlanSummary): boolean {
    if (apiPlan.policy?.in_policy != null) {
      return apiPlan.policy.in_policy;
    }
    return (
      resolveEsimInPolicy(
        this.inPolicyOverride(),
        apiPlan,
        this.apiProduct(),
      ) ?? false
    );
  }
}
