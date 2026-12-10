import { inject, Injectable } from '@angular/core';
import { ToastrService } from 'ngx-toastr';
import { finalize } from 'rxjs';

import { AnnouncementFormPayload } from '../../models/announcement-api.model';
import { buildAnnouncementFormData } from '../../utils/announcement-form-data.util';
import { AnnouncementApiService } from '../api/announcement-api.service';
import { AnnouncementDetailState } from '../state/announcement-detail.state';

@Injectable({
  providedIn: 'root',
})
export class AnnouncementDetailFacade {
  private readonly api = inject(AnnouncementApiService);
  private readonly state = inject(AnnouncementDetailState);
  private readonly toastr = inject(ToastrService);

  readonly announcement = this.state.announcement;
  readonly loading = this.state.loading;
  readonly deleting = this.state.deleting;
  readonly notFound = this.state.notFound;
  readonly error = this.state.error;

  loadById(id: string | null): void {
    this.state.setLoading(true);
    this.state.setNotFound(false);
    this.state.setError(null);
    this.state.setAnnouncement(null);

    if (!id) {
      this.state.setLoading(false);
      this.state.setNotFound(true);
      return;
    }

    this.api
      .getAnnouncementById(id)
      .pipe(finalize(() => this.state.setLoading(false)))
      .subscribe({
        next: (item) => {
          this.state.setAnnouncement(item);
          this.state.setNotFound(false);
          this.markAsRead(item.id);
        },
        error: (error: unknown) => {
          this.state.setAnnouncement(null);
          this.state.setNotFound(true);
          const message = this.backendErrorMessage(error);
          this.state.setError(message);
          this.toastr.error(message);
        },
      });
  }

  update(id: number, payload: AnnouncementFormPayload, onSuccess?: () => void): void {
    this.api.update(id, buildAnnouncementFormData(payload)).subscribe({
      next: (item) => {
        this.state.setAnnouncement(item);
        this.toastr.success('Announcement updated successfully');
        onSuccess?.();
      },
      error: (error: unknown) => {
        this.toastr.error(this.backendErrorMessage(error));
      },
    });
  }

  delete(id: number, onSuccess?: () => void): void {
    this.state.setDeleting(true);
    this.api
      .delete(id)
      .pipe(finalize(() => this.state.setDeleting(false)))
      .subscribe({
        next: () => {
          this.toastr.success('Announcement deleted successfully');
          onSuccess?.();
        },
        error: (error: unknown) => {
          this.toastr.error(this.backendErrorMessage(error));
        },
      });
  }

  private markAsRead(id: number): void {
    this.api.markAsRead(id).subscribe({
      error: () => {},
    });
  }

  private backendErrorMessage(error: unknown): string {
    const err = error as {
      error?: { message?: string };
      message?: string;
    };
    return (
      err?.error?.message ||
      err?.message ||
      'Something went wrong'
    );
  }
}
