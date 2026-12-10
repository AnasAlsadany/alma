import type { InvoiceProfileFormValue } from '../services/models/invoice-profile.model';

const ALLOWED_LOGO_TYPES = new Set([
  'image/jpeg',
  'image/png',
  'image/gif',
  'image/webp',
]);

const LOGO_EXTENSION_TYPES: Record<string, string> = {
  jpg: 'image/jpeg',
  jpeg: 'image/jpeg',
  png: 'image/png',
  gif: 'image/gif',
  webp: 'image/webp',
};

function normalizeLogoFile(file: File): File | null {
  if (!(file instanceof File) || file.size === 0) {
    return null;
  }

  if (ALLOWED_LOGO_TYPES.has(file.type)) {
    return file;
  }

  const extension = file.name.split('.').pop()?.toLowerCase();
  if (!extension || !LOGO_EXTENSION_TYPES[extension]) {
    return null;
  }

  return new File([file], file.name, { type: LOGO_EXTENSION_TYPES[extension] });
}

function appendLogo(formData: FormData, logo: File | null): void {
  const normalizedLogo = logo ? normalizeLogoFile(logo) : null;
  if (!normalizedLogo) {
    return;
  }

  formData.append('logo', normalizedLogo, normalizedLogo.name);
}

export function buildInvoiceProfileFormData(
  value: InvoiceProfileFormValue,
  mode: 'create' | 'update',
): FormData {
  const formData = new FormData();

  if (mode === 'update') {
    formData.append('_method', 'PUT');
    formData.append('remove_logo', String(value.remove_logo ?? false));
  }

  appendLogo(formData, value.logo);

  formData.append('show_default_logo', String(value.show_default_logo));
  formData.append('is_default', String(value.is_default ?? false));
  formData.append('display_name', value.display_name);
  formData.append('billing_entity_name', value.billing_entity_name);
  formData.append('billing_address', value.billing_address);
  formData.append('address_display_name', value.address_display_name);
  formData.append('country_id', String(value.country_id));
  formData.append('city', value.city);
  formData.append('billing_entity_code', value.billing_entity_code);
  formData.append('currency', value.currency);
  formData.append('commercial_registry_number', value.commercial_registry_number);
  formData.append('vat_number', value.vat_number);
  formData.append('tax_description', value.tax_description);
  formData.append('contact_first_name', value.contact_first_name);
  formData.append('contact_last_name', value.contact_last_name);
  formData.append('contact_work_email', value.contact_work_email);

  return formData;
}
