import { Component, input } from '@angular/core';
import { TranslateModule } from '@ngx-translate/core';

@Component({
  selector: 'app-cancellation-tab',
  imports: [TranslateModule],
  templateUrl: './cancellation-tab.component.html',
  styleUrl: './cancellation-tab.component.css'
})
export class CancellationTabComponent {
  
  flight = input.required<any>(); 

}
