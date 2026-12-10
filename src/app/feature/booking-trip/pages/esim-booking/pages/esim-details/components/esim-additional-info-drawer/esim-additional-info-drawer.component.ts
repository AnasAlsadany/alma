import { ChangeDetectionStrategy, Component, computed, input, output, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TranslateModule } from '@ngx-translate/core';
import {
  Destination,
  EsimPlanCancellationRule,
  EsimPlanDetail,
  EsimPlanSummary,
  EsimProduct,
} from '../../../../shared/models/esim-catalog.model';
import {
  esimFlagUrl,
  formatEsimCoverage,
  resolveEsimI18nToken,
  formatEsimDataAllowance,
  formatEsimPrice,
  formatEsimValidity,
} from '../../../../shared/utils/esim-format.util';
import { resolveEsimInPolicy } from '../../../../shared/utils/esim-policy.util';

interface EsimAdditionalInfoView {
  network: string;
  planType: string;
  validityPolicy: string;
  callingCredit: string;
  ipRouting: string;
  ekyc: string;
  topUpOption: string;
  otherInfo: string;
}

interface CancellationPlanSummaryView {
  countryName: string;
  providerName: string;
  flagUrl: string | null;
  coverage: string;
  dataLabel: string;
  dataCalls: boolean;
  validity: string;
  currency: string;
  price: string;
  inPolicy: boolean;
}

interface CancellationPolicySection {
  labelKey: string;
  text: string;
}

@Component({
  selector: 'app-esim-additional-info-drawer',
  standalone: true,
  imports: [CommonModule, TranslateModule],
  templateUrl: './esim-additional-info-drawer.component.html',
  styleUrl: './esim-additional-info-drawer.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class EsimAdditionalInfoDrawerComponent {
  readonly plan = input<EsimPlanSummary | null>(null);
  readonly product = input<EsimProduct | null>(null);
  readonly detail = input<EsimPlanDetail | null>(null);
  readonly destination = input<Destination | null>(null);

  readonly coverageClick = output<void>();
  readonly resolveI18n = resolveEsimI18nToken;

  readonly currentTab = signal<'Additional Info' | 'Cancellation'>(
    'Additional Info',
  );

  readonly tabs: ('Additional Info' | 'Cancellation')[] = [
    'Additional Info',
    'Cancellation',
  ];

  readonly info = computed<EsimAdditionalInfoView>(() => {
    const p = this.plan() ?? this.detail();
    const entries = this.detail()?.additional_info ?? [];
    const findByTitle = (keyword: string): string =>
      entries.find((entry) =>
        entry.title.toLowerCase().includes(keyword),
      )?.content ?? '';

    const networkFromPlan =
      typeof p?.network_info === 'string' ? p.network_info.trim() : '';

    return {
      network: findByTitle('network') || networkFromPlan,
      planType:
        p?.plan_type === 'data_calls'
          ? 'ESIM_BOOKING.PLAN_TYPE_DATA_CALLS'
          : 'ESIM_BOOKING.PLAN_TYPE_DATA_ONLY_LABEL',
      validityPolicy: findByTitle('validity'),
      callingCredit:
        findByTitle('calling') ||
        (p?.calling_credit_supported ? 'ESIM_BOOKING.YES' : 'ESIM_BOOKING.NO'),
      ipRouting:
        findByTitle('ip routing') ||
        findByTitle('routing') ||
        (p?.ip_routing_supported ? 'ESIM_BOOKING.YES' : 'ESIM_BOOKING.NO'),
      ekyc:
        findByTitle('ekyc') ||
        (p?.ekyc_required
          ? 'ESIM_BOOKING.REQUIRED'
          : 'ESIM_BOOKING.NOT_REQUIRED'),
      topUpOption:
        findByTitle('top') ||
        (p?.topup_available
          ? 'ESIM_BOOKING.AVAILABLE'
          : 'ESIM_BOOKING.NOT_AVAILABLE'),
      otherInfo: findByTitle('other'),
    };
  });

  readonly policyTitle = computed(() => {
    const title = this.detail()?.cancellation?.title?.trim();
    return title || 'ESIM_BOOKING.CANCELLATION_POLICY';
  });

  readonly summary = computed<CancellationPlanSummaryView | null>(() => {
    const plan = this.plan() ?? this.detail();
    if (!plan) {
      return null;
    }

    const destination =
      this.destination() ?? this.detail()?.destination ?? null;
    const providerName =
      this.product()?.provider?.name ??
      this.detail()?.provider?.name ??
      '';
    const coverageCount =
      this.product()?.supported_countries_count ??
      this.detail()?.esim?.supported_countries_count ??
      this.detail()?.countries?.length ??
      null;
    const dataLabel = formatEsimDataAllowance(plan);

    return {
      countryName: destination?.name ?? '',
      providerName,
      flagUrl: esimFlagUrl(destination),
      coverage: formatEsimCoverage(coverageCount),
      dataLabel,
      dataCalls: plan.plan_type === 'data_calls',
      validity: formatEsimValidity(plan),
      currency: plan.pricing?.currency ?? '',
      price: formatEsimPrice(plan.pricing?.total_price),
      inPolicy: resolveEsimInPolicy(null, plan, this.product()) ?? false,
    };
  });

  readonly feeTitle = computed(() => 'ESIM_BOOKING.CANCELLATION_FEE_TITLE');

  readonly feeDescription = computed(() => {
    const cancellation = this.detail()?.cancellation;
    const fromApi =
      cancellation?.description?.trim() ||
      cancellation?.intro_text?.trim();
    return fromApi || null;
  });

  readonly feeRules = computed<EsimPlanCancellationRule[]>(() => {
    const rules = this.detail()?.cancellation?.rules ?? [];
    return [...rules].sort(
      (a, b) => (a.sort_order ?? 0) - (b.sort_order ?? 0),
    );
  });

  readonly policySections = computed<CancellationPolicySection[]>(() => {
    const cancellation = this.detail()?.cancellation;
    if (!cancellation) {
      return [];
    }

    const sections: CancellationPolicySection[] = [];
    if (cancellation.free_cancellation_text?.trim()) {
      sections.push({
        labelKey: 'ESIM_BOOKING.FREE_CANCELLATION_LABEL',
        text: cancellation.free_cancellation_text.trim(),
      });
    }
    if (cancellation.paid_cancellation_text?.trim()) {
      sections.push({
        labelKey: 'ESIM_BOOKING.PAID_CANCELLATION_LABEL',
        text: cancellation.paid_cancellation_text.trim(),
      });
    }
    const refund =
      cancellation.refund_timeline_text?.trim() ||
      cancellation.refund_text?.trim();
    if (refund) {
      sections.push({
        labelKey: 'ESIM_BOOKING.REFUND_TIMELINE_LABEL',
        text: refund,
      });
    }
    if (cancellation.note_text?.trim()) {
      sections.push({
        labelKey: 'ESIM_BOOKING.NOTE_LABEL',
        text: cancellation.note_text.trim(),
      });
    }
    return sections;
  });

  readonly hasCancellationContent = computed(
    () =>
      this.feeRules().length > 0 ||
      this.policySections().length > 0 ||
      !!this.detail()?.cancellation?.title?.trim() ||
      !!this.feeDescription(),
  );


  readonly cancellationLines = computed<string[]>(() => {
    const cancellation = this.detail()?.cancellation;
    if (!cancellation) return [];
    const lines = [
      cancellation.title,
      cancellation.description,
      cancellation.free_cancellation_text,
      cancellation.paid_cancellation_text,
      cancellation.refund_timeline_text ?? cancellation.refund_text,
      cancellation.note_text,
      ...(cancellation.rules ?? []).map(
        (rule) => `${rule.request_time_label}: ${rule.cancellation_fee_label}`,
      ),
    ];
    return lines.filter((line): line is string => !!line?.trim());
  });

  selectTab(tab: 'Additional Info' | 'Cancellation'): void {
    this.currentTab.set(tab);
  }

  onCoverageClick(event: Event): void {
    event.stopPropagation();
    this.coverageClick.emit();
  }
}
