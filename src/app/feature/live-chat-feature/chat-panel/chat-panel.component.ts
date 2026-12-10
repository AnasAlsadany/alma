import { Component, inject } from '@angular/core';
import { ChatSidebarComponent } from './chat-sidebar/chat-sidebar.component';
import { ChatThreadComponent } from './chat-thread/chat-thread.component';
import { LiveChatFacade } from '../services/store/facade/live-chat.facade';

@Component({
  selector: 'app-chat-panel',
  imports: [ChatSidebarComponent, ChatThreadComponent],
  templateUrl: './chat-panel.component.html',
  styleUrl: './chat-panel.component.css',
})
export class ChatPanelComponent {
  private readonly facade = inject(LiveChatFacade);

  readonly conversation = this.facade.conversation;
}
