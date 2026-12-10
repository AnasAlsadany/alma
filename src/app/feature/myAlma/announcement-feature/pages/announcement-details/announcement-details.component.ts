import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  inject,
  signal,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { DatePipe } from '@angular/common';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { map } from 'rxjs/operators';

import { PageHeadComponent } from 'shared/components/page-head/page-head.component';
import { LoadingSpinnerComponent } from 'shared/components/loading/loading-spinner.component';
import { CustomBtnComponent } from 'shared/components/button/custom-btn/custom-btn.component';

import { AddAnnouncementDrawerComponent } from '../../components/add-announcement-drawer/add-announcement-drawer.component';
import { AnnouncementDetailFacade } from '../../service/facade/announcement-detail.facade';
import { AnnouncementFacade } from '../../service/facade/announcement.facade';
import {
  Announcement,
  AnnouncementStatus,
} from '../../models/announcement.model';

@Component({
  selector: 'app-announcement-details',
  imports: [
    PageHeadComponent,
    TranslateModule,
    DatePipe,
    RouterLink,
    LoadingSpinnerComponent,
    CustomBtnComponent,
    AddAnnouncementDrawerComponent,
  ],
  templateUrl: './announcement-details.component.html',
  styleUrl: './announcement-details.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AnnouncementDetailsComponent {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly destroyRef = inject(DestroyRef);
  private readonly translate = inject(TranslateService);
  readonly detailFacade = inject(AnnouncementDetailFacade);
  private readonly listFacade = inject(AnnouncementFacade);

  readonly openEditDrawer = signal(false);
  readonly editingAnnouncement = signal<Announcement | null>(null);

  constructor() {
    this.listFacade.loadMeta();
    this.route.paramMap
      .pipe(
        takeUntilDestroyed(this.destroyRef),
        map((p) => p.get('id')),
      )
      .subscribe((id) => this.detailFacade.loadById(id));
  }

  statusBadgeClass(status: AnnouncementStatus): string {
    switch (status) {
      case 'published':
        return 'announcement-details-badge--success';
      case 'scheduled':
        return 'announcement-details-badge--warning';
      case 'draft':
      default:
        return 'announcement-details-badge--neutral';
    }
  }

  onEdit(): void {
    const ann = this.detailFacade.announcement();
    if (!ann) return;
    this.editingAnnouncement.set(ann);
    this.openEditDrawer.set(true);
  }

  onEditSubmitted(): void {
    const id = this.detailFacade.announcement()?.id;
    this.editingAnnouncement.set(null);
    if (id != null) {
      this.detailFacade.loadById(String(id));
    }
  }

  onDelete(): void {
    const ann = this.detailFacade.announcement();
    if (!ann) return;
    const confirmed = window.confirm(
      this.translate.instant('ANNOUNCEMENT_DETAILS.DELETE_CONFIRM'),
    );
    if (!confirmed) return;
    this.detailFacade.delete(ann.id, () => {
      void this.router.navigate(['..'], { relativeTo: this.route });
    });
  }

  personNames(people: { name: string }[]): string {
    return people.map((p) => p.name).join(', ');
  }
}
