export const MAX_FILE_SIZE = 20 * 1024 * 1024;

export const ALLOWED_TYPES = [
  'image/png',
  'image/jpeg',
  'image/jpg',
  'image/gif',
  'image/webp',
  'application/pdf',
  'video/mp4',
  'video/quicktime',
  'video/x-msvideo',
  'application/msword',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  'application/vnd.ms-excel',
  'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
];

export function formatFileSize(bytes: number): string {
  if (!bytes || bytes === 0) {
    return '0 Bytes';
  }
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return `${Math.round((bytes / Math.pow(k, i)) * 100) / 100} ${sizes[i]}`;
}

export function getFileIcon(mimeOrName: string): string {
  const value = (mimeOrName || '').toLowerCase();
  if (value.includes('pdf')) {
    return '📄';
  }
  if (value.includes('word') || value.includes('doc')) {
    return '📝';
  }
  if (value.includes('sheet') || value.includes('xls')) {
    return '📊';
  }
  if (value.includes('image') || value.match(/\.(png|jpe?g|gif|webp)$/)) {
    return '🖼️';
  }
  return '📎';
}

export function isAllowedFile(file: File): boolean {
  if (file.size > MAX_FILE_SIZE) {
    return false;
  }
  if (ALLOWED_TYPES.includes(file.type)) {
    return true;
  }
  const name = file.name.toLowerCase();
  return /\.(png|jpe?g|gif|webp|pdf|mp4|mov|avi|doc|docx|xls|xlsx)$/.test(name);
}

export function buildPreviewUrl(file: File): string | undefined {
  if (!isImageFile(file)) {
    return undefined;
  }
  return URL.createObjectURL(file);
}

export function isImageMime(mime: string | null | undefined): boolean {
  return !!mime?.startsWith('image/');
}

export function isImageFile(file: File): boolean {
  if (file.type.startsWith('image/')) {
    return true;
  }
  return /\.(png|jpe?g|gif|webp)$/i.test(file.name);
}

export interface PendingFileAttachment {
  id: string;
  file: File;
  preview_url?: string;
  type: 'image' | 'file';
  name: string;
}

/** Builds a client-side pending attachment (with a unique id and optional image preview). */
export function createPendingAttachment(file: File): PendingFileAttachment {
  const isImage = isImageFile(file);
  return {
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`,
    file,
    type: isImage ? 'image' : 'file',
    name: file.name,
    preview_url: isImage ? URL.createObjectURL(file) : undefined,
  };
}
