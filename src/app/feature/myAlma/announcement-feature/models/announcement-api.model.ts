import type {
  Announcement,
  AnnouncementNotifyState,
  AnnouncementPublishMode,
  AnnouncementStatus,
  AnnouncementTargetAudience,
  AnnouncementType,
} from './announcement.model';

export interface AnnouncementApiResponse<T = void> {
  success: boolean;
  message: string;
  data?: T;
  meta?: AnnouncementListMeta;
  errors?: Record<string, string[]>;
}

export interface AnnouncementListMeta {
  current_page: number;
  last_page: number;
  per_page: number;
  total: number;
  from?: number;
  to?: number;
}

export interface AnnouncementMetaOption {
  value: string;
  label: string;
}

export interface AnnouncementMetaPerson {
  id: number;
  name: string;
  email: string;
}

export interface AnnouncementMeta {
  target_audiences: AnnouncementMetaOption[];
  statuses: AnnouncementMetaOption[];
  types: AnnouncementMetaOption[];
  publish_modes: AnnouncementMetaOption[];
  corporates: AnnouncementMetaPerson[];
  travelers: AnnouncementMetaPerson[];
}

export interface AnnouncementDatePreset {
  value: string;
  label: string;
  days: number;
}

export interface AnnouncementFilters {
  corporates: AnnouncementMetaPerson[];
  travelers: AnnouncementMetaPerson[];
  types: AnnouncementMetaOption[];
  statuses: AnnouncementMetaOption[];
  date_presets: AnnouncementDatePreset[];
}

export interface AnnouncementListParams {
  tab?: 'all' | 'by_me';
  q?: string;
  posted_from?: string;
  posted_to?: string;
  status?: AnnouncementStatus | '';
  type?: AnnouncementType | '';
  page?: number;
  per_page?: number;
}

export interface AnnouncementDto {
  id: number;
  title: string;
  description?: string;
  type?: AnnouncementType;
  type_label?: string;
  status: AnnouncementStatus;
  status_label?: string;
  target_audience?: AnnouncementTargetAudience;
  target_audience_label?: string;
  image_url?: string | null;
  attachment?: { name: string; url: string } | null;
  scheduled_at?: string | null;
  published_at?: string | null;
  date?: string;
  notify_state?: AnnouncementNotifyState | null;
  notified_count?: number;
  created_by?: { id: number; name: string; email: string } | null;
  corporates?: { id: number; name: string; email: string }[];
  travelers?: { id: number; name: string; email: string }[];
  travelers_count?: number;
  created_at?: string;
  updated_at?: string;
}

export interface AnnouncementFormPayload {
  title: string;
  description: string;
  type?: AnnouncementType;
  targetAudience: AnnouncementTargetAudience;
  corporateIds: number[];
  travelerIds: number[];
  publishMode: AnnouncementPublishMode;
  scheduledAt: string;
  image: File | null;
  attachment: File | null;
}

export function mapAnnouncementDto(dto: AnnouncementDto): Announcement {
  const date =
    dto.date ||
    dto.published_at ||
    dto.scheduled_at ||
    dto.created_at ||
    '';

  return {
    id: dto.id,
    title: dto.title ?? '',
    description: dto.description ?? '',
    type: dto.type ?? 'general_update',
    typeLabel: dto.type_label ?? '',
    status: dto.status,
    statusLabel: dto.status_label ?? '',
    targetAudience: dto.target_audience ?? 'all_travelers',
    targetAudienceLabel: dto.target_audience_label ?? '',
    imageUrl: dto.image_url ?? null,
    attachment: dto.attachment ?? null,
    scheduledAt: dto.scheduled_at ?? null,
    publishedAt: dto.published_at ?? null,
    date,
    notifyState: dto.notify_state ?? null,
    notifiedCount: dto.notified_count ?? 0,
    createdBy: dto.created_by ?? null,
    corporates: dto.corporates ?? [],
    travelers: dto.travelers ?? [],
    travelersCount: dto.travelers_count ?? 0,
    createdAt: dto.created_at ?? '',
    updatedAt: dto.updated_at ?? '',
  };
}
