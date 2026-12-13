import {
  ChangeDetectionStrategy,
  Component,
  computed,
  effect,
  input,
  signal,
} from '@angular/core';
import { TranslateModule } from '@ngx-translate/core';
import { toDataURL } from 'qrcode';

@Component({
  selector: 'app-qr-code',
  standalone: true,
  imports: [TranslateModule],
  templateUrl: './qr-code.component.html',
  styleUrl: './qr-code.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class QrCodeComponent {
  readonly value = input<string>('');
  readonly size = input<number>(160);
  readonly fileName = input<string>('qr-code');
  readonly showDownload = input<boolean>(true);

  private readonly imageDataUrl = signal<string | null>(null);
  private readonly failed = signal<boolean>(false);

  readonly source = computed(() => this.imageDataUrl());
  readonly hasImage = computed(() => !!this.imageDataUrl());
  readonly hasError = computed(() => this.failed());

  constructor() {
    effect(() => {
      const value = this.value();
      const size = this.size();
      if (!value) {
        this.imageDataUrl.set(null);
        this.failed.set(false);
        return;
      }
      toDataURL(value, {
        width: size,
        margin: 1,
        errorCorrectionLevel: 'M',
      })
        .then((url) => {
          this.imageDataUrl.set(url);
          this.failed.set(false);
        })
        .catch(() => {
          this.imageDataUrl.set(null);
          this.failed.set(true);
        });
    });
  }

  download(): void {
    const dataUrl = this.imageDataUrl();
    if (!dataUrl) {
      return;
    }
    const link = document.createElement('a');
    link.href = dataUrl;
    link.download = `${this.fileName()}.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }
}
