import { Component, OnDestroy, OnInit, inject } from '@angular/core';
import { TranslateModule } from '@ngx-translate/core';
import { PageHeadComponent } from 'shared/components/page-head/page-head.component';
import { ChatPanelComponent } from './chat-panel/chat-panel.component';
import type { ChatTab } from './services/models/live-chat-api.model';
import { LiveChatFacade } from './services/store/facade/live-chat.facade';

@Component({
  selector: 'app-live-chat-feature',
  imports: [PageHeadComponent, TranslateModule, ChatPanelComponent],
  templateUrl: './live-chat-feature.component.html',
  styleUrl: './live-chat-feature.component.css',
})
export class LiveChatFeatureComponent implements OnInit, OnDestroy {
  private readonly facade = inject(LiveChatFacade);

  readonly tabs = this.facade.tabs;
  readonly activeTabKey = this.facade.activeTabKey;
  readonly loadingDirectory = this.facade.loadingDirectory;

  ngOnInit(): void {
    this.facade.loadDirectory();
  }

  selectTab(tab: ChatTab): void {
    this.facade.selectTab(tab);
  }

  ngOnDestroy(): void {
    this.facade.clear();
  }
}
