import { Component, DestroyRef, inject, OnInit, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { TranslateModule } from '@ngx-translate/core';
import { catchError, finalize, of } from 'rxjs';
import { PageHeadComponent } from 'shared/components/page-head/page-head.component';
import { ErrorHandlerService } from 'src/app/core/services/error-handler.service';
import { CustomerSupportService } from './services/customer-support.service';
import type {
  CustomerSupportEscalationInfo,
  CustomerSupportGeneralInfo,
} from './services/models/customer-support.model';

@Component({
  selector: 'app-customer-support-feature',
  imports: [TranslateModule, PageHeadComponent],
  templateUrl: './customer-support-feature.component.html',
  styleUrl: './customer-support-feature.component.css',
})
export class CustomerSupportFeatureComponent implements OnInit {
  private readonly customerSupportService = inject(CustomerSupportService);
  private readonly errorHandler = inject(ErrorHandlerService);
  private readonly destroyRef = inject(DestroyRef);

  readonly loading = signal(false);

  readonly generalInformation = signal<CustomerSupportGeneralInfo>({
    tmcName: '',
    tmcAddress: '',
    email: '',
    phoneNumber: '',
    mobileNumber: '',
    contactPersons: [],
    workingDays: '',
  });

  readonly escalation = signal<CustomerSupportEscalationInfo>({
    email: '',
    phoneNumber: '',
    mobileNumber: '',
  });

  ngOnInit(): void {
    this.loadCustomerSupport();
  }

  private loadCustomerSupport(): void {
    this.loading.set(true);
    this.customerSupportService
      .getTmcSupport()
      .pipe(
        takeUntilDestroyed(this.destroyRef),
        catchError((err) => {
          this.errorHandler.handleError(err, 'customer-support-tmc');
          return of(null);
        }),
        finalize(() => this.loading.set(false)),
      )
      .subscribe((data) => {
        if (!data) {
          return;
        }
        this.generalInformation.set(data.generalInformation);
        this.escalation.set(data.escalation);
      });
  }
}
