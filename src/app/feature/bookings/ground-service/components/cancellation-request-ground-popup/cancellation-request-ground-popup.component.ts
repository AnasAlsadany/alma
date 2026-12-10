import { Component, input, model, output } from '@angular/core';
import { TranslateModule } from '@ngx-translate/core';

import { DialogComponent } from 'src/app/feature/booking-trip/shared/ui/dialog/dialog.component';
import { CustomBtnComponent } from 'src/app/shared/components/button/custom-btn/custom-btn.component';

@Component({
  selector: 'app-cancellation-request-ground-popup',
  standalone: true,
  imports: [TranslateModule, DialogComponent, CustomBtnComponent],
  templateUrl: './cancellation-request-ground-popup.component.html',
  styleUrl: './cancellation-request-ground-popup.component.css',
})
export class CancellationRequestGroundPopupComponent {
  readonly open = model.required<boolean>();
  readonly title = input<string>('GROUND_SERVICE.CANCELLATION_REQUEST');
  readonly message = input<string>('GROUND_SERVICE.CANCEL_REQUEST_CONFIRM_MESSAGE');

  readonly confirmCancel = output<void>();
  readonly dismiss = output<void>();

  onClose(): void {
    this.open.set(false);
    this.dismiss.emit();
  }

  onBackToRequest(): void {
    this.open.set(false);
    this.dismiss.emit();
  }

  onCancelRequest(): void {
    this.open.set(false);
    this.confirmCancel.emit();
  }
}
