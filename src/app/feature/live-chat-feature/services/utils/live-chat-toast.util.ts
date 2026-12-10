import { TranslateService } from '@ngx-translate/core';
import { ToastrService } from 'ngx-toastr';
import { extractApiErrorMessage } from 'src/app/feature/booking-trip/components/home-search/concierge-search-tab/services/utils/http-error.util';

export function toastLiveChatError(
  toastr: ToastrService,
  translate: TranslateService,
  err: unknown,
  fallback: string,
): void {
  toastr.error(
    extractApiErrorMessage(err, fallback),
    translate.instant('ERROR') || 'Error',
    { enableHtml: true },
  );
}
