import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  inject,
  viewChild,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { TranslateModule } from '@ngx-translate/core';
import { ActivatedRoute, Router } from '@angular/router';
import { map } from 'rxjs/operators';
import { CustomBtnComponent } from 'shared/components/button/custom-btn/custom-btn.component';
import { PageHeadComponent } from 'shared/components/page-head/page-head.component';
import { InvoiceProfileFormComponent } from '../../components';
import type { InvoiceProfileFormValue } from '../../services/models';
import { InvoiceProfileDetailFacade, InvoiceProfileFormFacade } from '../../services/store/facade';

@Component({
  selector: 'app-edit-invoice-profile',
  imports: [
    TranslateModule,
    CustomBtnComponent,
    PageHeadComponent,
    InvoiceProfileFormComponent,
  ],
  templateUrl: './edit-invoice-profile.component.html',
  styleUrl: './edit-invoice-profile.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class EditInvoiceProfileComponent {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly destroyRef = inject(DestroyRef);

  readonly detailFacade = inject(InvoiceProfileDetailFacade);
  readonly formFacade = inject(InvoiceProfileFormFacade);
  readonly invoiceProfileForm = viewChild(InvoiceProfileFormComponent);

  constructor() {
    this.route.paramMap
      .pipe(
        takeUntilDestroyed(this.destroyRef),
        map((params) => params.get('id')),
      )
      .subscribe((id) => this.detailFacade.loadById(id));
  }

  onClose(): void {
    this.router.navigate(['/corporate/invoice-profile']);
  }

  onSubmit(): void {
    this.invoiceProfileForm()?.submit();
  }

  onSave(formValue: InvoiceProfileFormValue): void {
    const id = this.detailFacade.invoiceProfile()?.id;
    if (!id) {
      return;
    }

    this.formFacade.update(id, formValue, () => {
      this.router.navigate(['/corporate/invoice-profile']);
    });
  }
}
