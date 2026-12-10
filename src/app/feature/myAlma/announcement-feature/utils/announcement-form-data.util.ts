import type { AnnouncementFormPayload } from '../models/announcement-api.model';

export function buildAnnouncementFormData(
  value: AnnouncementFormPayload,
): FormData {
  const formData = new FormData();

  formData.append('title', value.title);
  formData.append('description', value.description);
  formData.append('target_audience', value.targetAudience);
  formData.append('publish_mode', value.publishMode);

  if (value.type) {
    formData.append('type', value.type);
  }

  if (value.targetAudience === 'specific_corporates') {
    formData.append('corporate_ids', JSON.stringify(value.corporateIds));
  }

  if (value.targetAudience === 'only_travelers') {
    formData.append('traveler_ids', JSON.stringify(value.travelerIds));
  }

  if (value.publishMode === 'schedule' && value.scheduledAt) {
    formData.append('scheduled_at', value.scheduledAt);
  }

  if (value.image instanceof File && value.image.size > 0) {
    formData.append('image', value.image, value.image.name);
  }

  if (value.attachment instanceof File && value.attachment.size > 0) {
    formData.append('attachment', value.attachment, value.attachment.name);
  }

  return formData;
}
