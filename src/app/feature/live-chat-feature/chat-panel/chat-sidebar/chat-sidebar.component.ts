import { Component, computed, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { TranslateModule } from '@ngx-translate/core';
import {
  SelectInputComponent,
  type SelectOption,
  type SelectValue,
} from 'src/app/shared/components/inputs/select-input/select-input.component';
import { LiveChatFacade } from '../../services/store/facade/live-chat.facade';
import { parseCorporateFilterValue } from '../../services/utils/live-chat-ui.util';
import { ConversationListComponent } from './conversation-list/conversation-list.component';
import { PeopleListComponent } from './people-list/people-list.component';

@Component({
  selector: 'app-chat-sidebar',
  imports: [
    CommonModule,
    FormsModule,
    TranslateModule,
    SelectInputComponent,
    PeopleListComponent,
    ConversationListComponent,
  ],
  templateUrl: './chat-sidebar.component.html',
  styleUrl: './chat-sidebar.component.css',
})
export class ChatSidebarComponent {
  private readonly facade = inject(LiveChatFacade);

  readonly activeTab = this.facade.activeTab;
  readonly corporateId = this.facade.corporateId;

  readonly corporateFilterOptions = computed<SelectOption[]>(() =>
    (this.activeTab()?.filters?.corporates ?? []).map((corporate) => ({
      value: corporate.id,
      label: corporate.name,
    })),
  );

  onCorporateFilterChange(value: SelectValue): void {
    const raw = Array.isArray(value) ? value[0] : value;
    this.facade.setCorporateFilter(
      parseCorporateFilterValue(raw == null || raw === '' ? '' : String(raw)),
    );
  }
}
