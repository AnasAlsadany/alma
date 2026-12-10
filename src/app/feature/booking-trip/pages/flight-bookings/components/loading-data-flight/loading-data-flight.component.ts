import { Component } from '@angular/core';
import { TranslateModule } from '@ngx-translate/core';
import { FlightLoadingComponent } from 'shared/svg/flight-loading/flight-loading.component';
@Component({
    selector: 'app-loading-data-flight',
    standalone: true,
    imports: [TranslateModule, FlightLoadingComponent],
    templateUrl: './loading-data-flight.component.html',
    styleUrl: './loading-data-flight.component.css'
})
export class LoadingDataFlightComponent {
}
