import { HttpClient, HttpParams } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from 'src/environments/environment';
import type {
  ApiResponse,
  ChatDirectory,
  ChatMessage,
  Conversation,
  ConversationsListData,
  EndConversationPayload,
  MarkReadData,
  MarkReadPayload,
  MessagesData,
  MessagesParams,
  OpenConversationPayload,
  SendMessagePayload,
} from '../models/live-chat-api.model';

@Injectable({
  providedIn: 'root',
})
export class LiveChatService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = `${environment.API_URL}/api/chat`;

  getDirectory(): Observable<ApiResponse<ChatDirectory>> {
    return this.http.get<ApiResponse<ChatDirectory>>(`${this.baseUrl}/directory`);
  }

  getConversationsByEndpoint(
    endpoint: string,
    corporateId?: number | null,
  ): Observable<ApiResponse<ConversationsListData>> {
    const url = endpoint.startsWith('http')
      ? endpoint
      : `${environment.API_URL}${endpoint.startsWith('/') ? endpoint : `/${endpoint}`}`;

    let params = new HttpParams();
    if (corporateId != null) {
      params = params.set('corporate_id', String(corporateId));
    }

    return this.http.get<ApiResponse<ConversationsListData>>(url, {
      params,
    });
  }

  openConversationWith(
    payload: OpenConversationPayload,
  ): Observable<ApiResponse<Conversation>> {
    return this.http.post<ApiResponse<Conversation>>(
      `${this.baseUrl}/conversations/with`,
      payload,
    );
  }

  getConversation(conversationId: number | string): Observable<ApiResponse<Conversation>> {
    return this.http.get<ApiResponse<Conversation>>(
      `${this.baseUrl}/conversations/${conversationId}`,
    );
  }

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
      { headers: { 'skip-loading': 'true' } },
    );
  }

  markRead(
    conversationId: number | string,
    payload?: MarkReadPayload,
  ): Observable<ApiResponse<MarkReadData>> {
    return this.http.post<ApiResponse<MarkReadData>>(
      `${this.baseUrl}/conversations/${conversationId}/messages/read`,
      payload ?? {},
      { headers: { 'skip-loading': 'true' } },
    );
  }

  endConversation(
    conversationId: number | string,
    payload?: EndConversationPayload,
  ): Observable<ApiResponse<Conversation>> {
    return this.http.post<ApiResponse<Conversation>>(
      `${this.baseUrl}/conversations/${conversationId}/end`,
      payload ?? {},
    );
  }
}
