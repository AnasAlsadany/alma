import { ChangeDetectionStrategy, Component, inject, OnDestroy, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { TranslateModule } from '@ngx-translate/core';
import { CustomBtnComponent } from 'shared/components/button/custom-btn/custom-btn.component';
import { PageHeadComponent } from 'shared/components/page-head/page-head.component';
import { InvoiceDetailFacade } from '../services/store/facade/invoice-detail.facade';

@Component({
  selector: 'app-view-invoice-feature',
  standalone: true,
  imports: [TranslateModule, CustomBtnComponent, PageHeadComponent],
  templateUrl: './view-invoice-feature.component.html',
  styleUrl: './view-invoice-feature.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ViewInvoiceFeatureComponent implements OnInit, OnDestroy {
  private readonly route = inject(ActivatedRoute);
  readonly facade = inject(InvoiceDetailFacade);

  ngOnInit(): void {
    this.facade.loadById(this.route.snapshot.paramMap.get('id'));
  }

  ngOnDestroy(): void {
    this.facade.reset();
  }
}
