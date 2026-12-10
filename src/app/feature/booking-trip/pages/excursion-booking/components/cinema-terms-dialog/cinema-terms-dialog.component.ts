import {
  Component,
  input,
  output,
  ChangeDetectionStrategy,
} from '@angular/core';
import { TranslateModule } from '@ngx-translate/core';
import { DialogComponent } from 'src/app/feature/booking-trip/shared/ui/dialog/dialog.component';
import type { MovieTerms } from '../../data-access/models/excursion-movie.model';

@Component({
  selector: 'app-cinema-terms-dialog',
  standalone: true,
  imports: [TranslateModule, DialogComponent],
  templateUrl: './cinema-terms-dialog.component.html',
  styleUrl: './cinema-terms-dialog.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CinemaTermsDialogComponent {
  /** Controls dialog visibility */
  readonly open = input<boolean>(false);

  /** Mapped terms payload from showtimes/{{id}}/terms */
  readonly termsData = input<MovieTerms | null>(null);

  /** Emitted when the user clicks "I AGREE" */
  readonly agree = output<void>();

  /** Emitted when the user clicks "CHANGE SHOWTIME" */
  readonly changeShowtime = output<void>();

  /** Emitted when the dialog is dismissed via the X button */
  readonly closed = output<void>();
}
