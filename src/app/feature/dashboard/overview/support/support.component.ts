import { Component } from '@angular/core';
import { ChartComponent } from "./chart/chart.component";
import { CardComponent } from "./card/card.component";

@Component({
  selector: 'app-support',
  imports: [ChartComponent, CardComponent],
  templateUrl: './support.component.html',
  styleUrl: './support.component.css'
})
export class SupportComponent {

}
