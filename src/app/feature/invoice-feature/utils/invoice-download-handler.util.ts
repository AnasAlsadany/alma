import type { HttpResponse } from '@angular/common/http';
import {
  extractFilenameFromContentDisposition,
  triggerBlobDownload,
} from './invoice-download.util';

function isErrorBlob(response: HttpResponse<Blob>, blob: Blob): boolean {
  const contentType = (response.headers.get('content-type') ?? blob.type).toLowerCase();
  return (
    response.status >= 400 ||
    contentType.includes('json') ||
    contentType.includes('text/html') ||
    contentType.includes('text/plain')
  );
}

async function readBlobErrorMessage(blob: Blob): Promise<string> {
  const text = await blob.text();
  try {
    const parsed = JSON.parse(text) as { message?: string };
    return parsed.message?.trim() || 'Failed to download invoice';
  } catch {
    return text.trim() || 'Failed to download invoice';
  }
}

export async function processInvoiceBlobDownload(
  response: HttpResponse<Blob>,
  id: number | string,
): Promise<string | null> {
  const blob = response.body;
  if (!blob) {
    return 'Failed to download invoice';
  }

  if (isErrorBlob(response, blob)) {
    return readBlobErrorMessage(blob);
  }

  const filename =
    extractFilenameFromContentDisposition(response.headers.get('content-disposition')) ??
    `invoice-${id}.pdf`;

  triggerBlobDownload(blob, filename);
  return null;
}

export async function readInvoiceDownloadError(blob: Blob): Promise<string | null> {
  let text: string;
  try {
    text = await blob.text();
  } catch {
    return null;
  }

  try {
    const parsed = JSON.parse(text) as { message?: unknown } | null;
    if (
      parsed &&
      typeof parsed === 'object' &&
      typeof parsed.message === 'string' &&
      parsed.message.trim()
    ) {
      return parsed.message.trim();
    }
    return null;
  } catch {
    return null;
  }
}

export async function handleInvoiceDownloadResponse(
  response: HttpResponse<Blob>,
  id: number | string,
): Promise<string | null> {
  const blob = response.body;
  if (!blob) {
    return 'Failed to download invoice';
  }

  const contentType = (response.headers.get('content-type') ?? blob.type).toLowerCase();
  if (isErrorBlob(response, blob) && contentType.includes('json')) {
    return (await readInvoiceDownloadError(blob)) ?? 'Failed to download invoice';
  }

  const filename =
    extractFilenameFromContentDisposition(response.headers.get('content-disposition')) ??
    `invoice-${id}.pdf`;

  triggerBlobDownload(blob, filename);
  return null;
}
