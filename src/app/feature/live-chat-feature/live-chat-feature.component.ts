import { Component } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { TranslateModule } from '@ngx-translate/core';
import { PageHeadComponent } from 'shared/components/page-head/page-head.component';

@Component({
  selector: 'app-live-chat-feature',
  imports: [
    PageHeadComponent,
    TranslateModule,
    RouterLink,
    RouterLinkActive,
    RouterOutlet,
  ],
  templateUrl: './live-chat-feature.component.html',
  styleUrl: './live-chat-feature.component.css',
})
export class LiveChatFeatureComponent {}
