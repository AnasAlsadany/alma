import { ChangeDetectionStrategy, Component, inject, input } from '@angular/core';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { SnackbarService } from 'src/app/shared/components/snackbar/snackbar.service';

@Component({
  selector: 'app-copy-field',
  standalone: true,
  imports: [TranslateModule],
  templateUrl: './copy-field.component.html',
  styleUrl: './copy-field.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CopyFieldComponent {
  private readonly snackbar = inject(SnackbarService);
  private readonly translate = inject(TranslateService);

  readonly label = input<string>('');
  readonly value = input<string>('');

  copy(): void {
    const value = this.value();
    if (!value) {
      return;
    }
    navigator.clipboard
      .writeText(value)
      .then(() => {
        this.snackbar.success(this.translate.instant('COPIED_TO_CLIPBOARD'));
      })
      .catch(() => {
        this.snackbar.error(this.translate.instant('COPY_FAILED'));
      });
  }
}
