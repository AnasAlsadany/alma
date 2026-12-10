import { HttpClient, HttpParams } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from 'src/environments/environment';
import type { ApiResponse } from '../models/concierge-api.model';
import type {
  ChatMessage,
  MarkReadData,
  MarkReadPayload,
  MessagesData,
  MessagesParams,
  SendMessagePayload,
} from '../models/concierge-chat-api.model';

@Injectable({
  providedIn: 'root',
})
export class ConciergeChatService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = `${environment.API_URL}/api/chat`;

  getMessages(
    conversationId: number | string,
    params?: MessagesParams,
  ): Observable<ApiResponse<MessagesData>> {
    let httpParams = new HttpParams();
    if (params?.per_page != null) {
      httpParams = httpParams.set('per_page', String(params.per_page));
    }
    if (params?.page != null) {
      httpParams = httpParams.set('page', String(params.page));
    }
    return this.http.get<ApiResponse<MessagesData>>(
      `${this.baseUrl}/conversations/${conversationId}/messages`,
      { params: httpParams },
    );
  }

  sendMessage(
    conversationId: number | string,
    body: SendMessagePayload | FormData,
  ): Observable<ApiResponse<ChatMessage>> {
    return this.http.post<ApiResponse<ChatMessage>>(
      `${this.baseUrl}/conversations/${conversationId}/messages`,
      body,
    );
  }

  markRead(
    conversationId: number | string,
    payload?: MarkReadPayload,
  ): Observable<ApiResponse<MarkReadData>> {
    return this.http.post<ApiResponse<MarkReadData>>(
      `${this.baseUrl}/conversations/${conversationId}/messages/read`,
      payload ?? {},
    );
  }
}
