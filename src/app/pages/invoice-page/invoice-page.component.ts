import { Component } from '@angular/core';
import { InvoiceFeatureComponent } from "src/app/feature/invoice-feature/invoice-feature.component";

@Component({
  selector: 'app-invoice-page',
  imports: [InvoiceFeatureComponent],
  templateUrl: './invoice-page.component.html',
  styleUrl: './invoice-page.component.css'
})
export class InvoicePageComponent {

}
