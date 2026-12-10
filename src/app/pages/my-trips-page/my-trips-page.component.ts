import { Component } from '@angular/core';
import { MyTripsFeatureComponent } from "src/app/feature/my-trips-feature/my-trips-feature.component";

@Component({
  selector: 'app-my-trips-page',
  imports: [MyTripsFeatureComponent],
  templateUrl: './my-trips-page.component.html',
  styleUrl: './my-trips-page.component.css'
})
export class MyTripsPageComponent {

}
