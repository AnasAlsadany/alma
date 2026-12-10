export type AnnouncementStatus = 'draft' | 'published' | 'scheduled';

export type AnnouncementTargetAudience =
  | 'all_travelers'
  | 'specific_corporates'
  | 'only_travelers';

export type AnnouncementPublishMode = 'draft' | 'schedule' | 'publish';

export type AnnouncementType =
  | 'general_update'
  | 'system_alert'
  | 'promotional_broadcast';

export type AnnouncementNotifyState =
  | 'idle'
  | 'queued'
  | 'processing'
  | 'done'
  | 'failed';

export interface AnnouncementPerson {
  id: number;
  name: string;
  email: string;
}

export interface AnnouncementAttachment {
  name: string;
  url: string;
}

export interface Announcement {
  id: number;
  title: string;
  description: string;
  type: AnnouncementType;
  typeLabel: string;
  status: AnnouncementStatus;
  statusLabel: string;
  targetAudience: AnnouncementTargetAudience;
  targetAudienceLabel: string;
  imageUrl: string | null;
  attachment: AnnouncementAttachment | null;
  scheduledAt: string | null;
  publishedAt: string | null;
  date: string;
  notifyState: AnnouncementNotifyState | null;
  notifiedCount: number;
  createdBy: AnnouncementPerson | null;
  corporates: AnnouncementPerson[];
  travelers: AnnouncementPerson[];
  travelersCount: number;
  createdAt: string;
  updatedAt: string;
}
