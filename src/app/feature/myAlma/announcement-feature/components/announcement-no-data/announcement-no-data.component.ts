import { Component, EventEmitter, Output } from '@angular/core';
import { TranslateModule } from '@ngx-translate/core';
import { NoDataComponent } from 'shared/components/no-data/no-data.component';
import { AnnouncementNotFoundComponent } from 'shared/svg/announcement-not-found/announcement-not-found.component';

@Component({
  selector: 'app-announcement-no-data',
  imports: [NoDataComponent,TranslateModule],
  templateUrl: './announcement-no-data.component.html',
  styleUrl: './announcement-no-data.component.css'
})
export class AnnouncementNoDataComponent {
  noAnnouncementSvg = AnnouncementNotFoundComponent;
  @Output() addAnnouncement = new EventEmitter<void>();
  onAddAnnouncement() {
    this.addAnnouncement.emit();
  }

}
