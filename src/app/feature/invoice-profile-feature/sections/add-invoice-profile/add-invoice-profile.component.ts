import { ChangeDetectionStrategy, Component, inject, viewChild } from '@angular/core';
import { TranslateModule } from '@ngx-translate/core';
import { Router } from '@angular/router';
import { CustomBtnComponent } from 'shared/components/button/custom-btn/custom-btn.component';
import { PageHeadComponent } from 'shared/components/page-head/page-head.component';
import { InvoiceProfileFormComponent } from '../../components';
import type { InvoiceProfileFormValue } from '../../services/models';
import { InvoiceProfileFormFacade } from '../../services/store/facade';

@Component({
  selector: 'app-add-invoice-profile',
  imports: [
    TranslateModule,
    CustomBtnComponent,
    PageHeadComponent,
    InvoiceProfileFormComponent,
  ],
  templateUrl: './add-invoice-profile.component.html',
  styleUrl: './add-invoice-profile.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AddInvoiceProfileComponent {
  private readonly router = inject(Router);
  readonly formFacade = inject(InvoiceProfileFormFacade);

  readonly invoiceProfileForm = viewChild(InvoiceProfileFormComponent);

  onClose(): void {
    this.router.navigate(['/corporate/invoice-profile']);
  }

  onSubmit(): void {
    this.invoiceProfileForm()?.submit();
  }

  onSave(formValue: InvoiceProfileFormValue): void {
    this.formFacade.create(formValue, () => {
      this.router.navigate(['/corporate/invoice-profile']);
    });
  }
}
