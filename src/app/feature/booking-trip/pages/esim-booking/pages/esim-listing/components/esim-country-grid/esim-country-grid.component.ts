import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { TranslateModule } from '@ngx-translate/core';
import { Destination, EsimProduct } from '../../../../shared/models/esim-catalog.model';
import { esimFlagUrl, formatEsimPrice } from '../../../../shared/utils/esim-format.util';

@Component({
  selector: 'app-esim-country-grid',
  standalone: true,
  imports: [TranslateModule],
  templateUrl: './esim-country-grid.component.html',
  styleUrl: './esim-country-grid.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class EsimCountryGridComponent {
  readonly products = input.required<EsimProduct[]>();

  readonly destination = input<Destination | null>(null);

  readonly productSelected = output<EsimProduct>();

  readonly formatPrice = formatEsimPrice;
  readonly flagUrl = esimFlagUrl;

  onProductClick(product: EsimProduct): void {
    this.productSelected.emit(product);
  }
}
