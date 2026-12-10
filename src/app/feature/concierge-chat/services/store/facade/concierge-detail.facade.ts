import { inject, Injectable, OnDestroy } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';
import { ToastrService } from 'ngx-toastr';
import { catchError, finalize, Observable, of, Subscription, tap } from 'rxjs';
import { RealtimeService } from 'src/app/core/services/realtime.service';
import { AuthService } from 'src/app/feature/Auth/auth.service';
import { ConciergeService } from '../../api/concierge.service';
import type {
  ApiResponse,
  CloseRequestPayload,
  ConciergeRealtimePayload,
  ConciergeRequest,
  SurveyPayload,
} from '../../models/concierge-api.model';
import { isConciergeQueueClosed } from '../../utils/concierge-queue-status';
import { ConciergeDetailStore } from '../state/concierge-detail.store';
import { ConciergeChatFacade } from './concierge-chat.facade';

@Injectable({
  providedIn: 'root',
})
export class ConciergeDetailFacade implements OnDestroy {
  private readonly api = inject(ConciergeService);
  private readonly store = inject(ConciergeDetailStore);
  private readonly chatFacade = inject(ConciergeChatFacade);
  private readonly realtime = inject(RealtimeService);
  private readonly authService = inject(AuthService);
  private readonly toastr = inject(ToastrService);
  private readonly translate = inject(TranslateService);

  private realtimeSubs: Subscription[] = [];
  private userChannel: string | null = null;

  readonly request = this.store.request;
  readonly loading = this.store.loading;

  load(id: number | string): void {
    this.store.setLoading(true);
    this.api
      .getRequest(id)
      .pipe(finalize(() => this.store.setLoading(false)))
      .subscribe({
        next: (response) => {
          this.store.setRequest(response.data ?? null);
        },
        error: (err) => {
          this.store.setRequest(null);
          this.toastr.error(
            err?.error?.message || 'Failed to load request',
            this.translate.instant('ERROR') || 'Error',
          );
        },
      });
  }

  close(
    id: number | string,
    payload?: CloseRequestPayload,
  ): Observable<ApiResponse<ConciergeRequest> | null> {
    this.store.setLoading(true);
    return this.api.closeRequest(id, payload).pipe(
      finalize(() => this.store.setLoading(false)),
      tap((response) => {
        const previousConversationId = this.store.request()?.conversation_id;
        this.store.setRequest(response.data ?? null);
        const conversationId = response.data?.conversation_id ?? previousConversationId;
        if (conversationId) {
          this.chatFacade.loadMessages(conversationId);
        }
        this.toastr.success(
          response.message || 'Request closed',
          this.translate.instant('SUCCESS') || 'Success',
        );
      }),
      catchError((err) => {
        this.toastr.error(
          err?.error?.message || 'Failed to close request',
          this.translate.instant('ERROR') || 'Error',
        );
        return of(null);
      }),
    );
  }

  submitSurvey(id: number | string, payload: SurveyPayload): void {
    this.store.setLoading(true);
    this.api
      .submitSurvey(id, payload)
      .pipe(finalize(() => this.store.setLoading(false)))
      .subscribe({
        next: (response) => {
          this.store.setRequest(response.data ?? null);
          this.toastr.success(
            response.message || 'Survey submitted',
            this.translate.instant('SUCCESS') || 'Success',
          );
        },
        error: (err) => {
          this.toastr.error(
            err?.error?.message || 'Failed to submit survey',
            this.translate.instant('ERROR') || 'Error',
          );
        },
      });
  }

  startRealtime(): void {
    const userId = this.authService.getCurrentUser()?.id;
    if (!userId || this.realtimeSubs.length) {
      return;
    }

    this.userChannel = `concierge.user.${userId}`;
    this.realtimeSubs.push(
      this.realtime
        .listen<ConciergeRealtimePayload>(this.userChannel, 'concierge.status.updated')
        .subscribe((payload) => {
          const current = this.store.request();
          if (current && payload.request?.id === current.id) {
            const wasOpen = !isConciergeQueueClosed(current);
            this.store.setRequest(payload.request);
            if (
              wasOpen &&
              isConciergeQueueClosed(payload.request) &&
              payload.request.conversation_id
            ) {
              this.chatFacade.loadMessages(payload.request.conversation_id);
            }
          }
        }),
    );
  }

  stopRealtime(): void {
    this.realtimeSubs.forEach((sub) => sub.unsubscribe());
    this.realtimeSubs = [];
    this.userChannel = null;
  }

  clear(): void {
    this.stopRealtime();
    this.store.setRequest(null);
  }

  ngOnDestroy(): void {
    this.clear();
  }
}
