import { Component, DestroyRef, OnInit, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { TranslateModule, TranslateService } from '@ngx-translate/core';

import { CustomBtnComponent } from '../../../../../shared/components/button/custom-btn/custom-btn.component';
import { SnackbarService } from '../../../../../shared/components/snackbar/snackbar.service';
import { CashbackService } from '../../cashback.service';
import { CashbackOption } from '../../models/cashback.model';
import { cashbackErrorMessage } from '../../utils/cashback-error.util';
import {
  formatDate,
  formatMoney,
  formatPercentage,
} from '../../utils/cashback-format.util';

interface RuleView {
  label: string;
  amount: string | null;
}

@Component({
  selector: 'app-details-cashback-schema',
  imports: [TranslateModule, RouterLink, CustomBtnComponent],
  templateUrl: './details-cashback-schema.component.html',
  styleUrl: './details-cashback-schema.component.css',
})
export class DetailsCashbackSchemaComponent implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly destroyRef = inject(DestroyRef);
  private readonly translate = inject(TranslateService);
  private readonly cashbackService = inject(CashbackService);
  private readonly snackbar = inject(SnackbarService);

  readonly schemaListPath = '/alma/cashback/list/cashback';

  loading = true;
  notFound = false;

  schemaId: string | null = null;
  tierLevel = '';
  servicesLabel = '-';
  startDateLabel = '-';
  minimumAmountLabel = '-';
  maximumAmountLabel = '-';
  percentageLabel = '-';
  applicableRules: RuleView[] = [];
  exclusionRules: RuleView[] = [];

  private serviceLabels: Record<string, string> = {};
  private ruleLabels: Record<string, string> = {};

  get periodLabel(): string {
    return this.translate.instant('YEARLY');
  }

  ngOnInit(): void {
    this.loadOptions();

    this.route.params
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((params) => {
        this.schemaId = params['id'] ?? null;
        if (this.schemaId) {
          this.loadScheme(this.schemaId);
        } else {
          this.loading = false;
          this.router.navigate([this.schemaListPath]);
        }
      });
  }

  private loadOptions(): void {
    this.cashbackService
      .getSchemeOptions()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (response) => {
          const options = response.data;
          this.serviceLabels = this.toLabelMap(options?.services ?? []);
          this.ruleLabels = {
            ...this.toLabelMap(options?.applicable_rules ?? []),
            ...this.toLabelMap(options?.exclusion_rules ?? []),
          };
          // Labels arrived after the scheme may have rendered.
          if (this.schemaId && !this.loading) {
            this.loadScheme(this.schemaId);
          }
        },
        error: () => {
          // Keys are shown when the catalog is unavailable.
        },
      });
  }

  private toLabelMap(options: CashbackOption[]): Record<string, string> {
    const map: Record<string, string> = {};
    for (const option of options) {
      map[option.key] = option.label;
    }
    return map;
  }

  private loadScheme(id: string): void {
    this.loading = true;
    this.cashbackService
      .getScheme(id)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (response) => {
          const scheme = response.data;
          this.notFound = false;
          this.tierLevel = scheme.tier_level || '-';
          this.servicesLabel =
            (scheme.services ?? [])
              .map((key) => this.serviceLabels[key] ?? key)
              .join(', ') || '-';
          this.startDateLabel = formatDate(scheme.start_date);
          this.minimumAmountLabel = formatMoney(scheme.minimum_amount);
          this.maximumAmountLabel = formatMoney(scheme.maximum_amount);
          this.percentageLabel = formatPercentage(scheme.percentage);
          this.applicableRules = (scheme.applicable_rules ?? []).map((rule) =>
            this.toRuleView(rule.key, rule.amount),
          );
          this.exclusionRules = (scheme.exclusion_rules ?? []).map((rule) =>
            this.toRuleView(rule.key, rule.amount),
          );
          this.loading = false;
        },
        error: (error) => {
          this.loading = false;
          this.notFound = true;
          this.snackbar.error(cashbackErrorMessage(error));
        },
      });
  }

  private toRuleView(key: string, amount: string | null): RuleView {
    return {
      label: this.ruleLabels[key] ?? key,
      amount: amount ? formatMoney(amount) : null,
    };
  }

  onEdit(): void {
    if (!this.schemaId) {
      return;
    }
    this.router.navigate(['/alma/cashback/edit-cashback-schema', this.schemaId]);
  }
}
