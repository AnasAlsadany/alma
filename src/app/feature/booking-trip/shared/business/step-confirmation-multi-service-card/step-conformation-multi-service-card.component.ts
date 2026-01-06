import { Component, EventEmitter, Output } from '@angular/core';
import { TranslateModule } from '@ngx-translate/core';
import { CustomBtnComponent } from "shared/components/button/custom-btn/custom-btn.component";

@Component({
  selector: 'app-step-conformation-multi-service-card',
  standalone: true,
  imports: [TranslateModule, CustomBtnComponent],
  templateUrl: './step-conformation-multi-service-card.component.html',
  styleUrl: './step-conformation-multi-service-card.component.css'
})
export class StepConformationMultiServiceCardComponent {
  @Output() backToHome = new EventEmitter<void>();
}
