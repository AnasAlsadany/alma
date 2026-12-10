import type {
  SectorsPolicyFormValue,
  TravelPolicyLtaMetadata,
} from '../../models/travel-policy-lta-metadata.model';
import { omitWhenCardDisabled } from '../policy-card-form-value.util';

export type LtaFieldsSource =
  | { lta_period?: unknown; lta_sectors_allowed?: unknown }
  | Record<string, unknown>
  | null
  | undefined;

export function mapLtaFieldsToSectorsPreset(
  source: LtaFieldsSource,
): SectorsPolicyFormValue | null {
  if (!source || typeof source !== 'object') {
    return null;
  }

  const data = source as Record<string, unknown>;
  const ltaPeriod = data['lta_period'];
  const ltaSectors = data['lta_sectors_allowed'];

  if (!ltaPeriod && ltaSectors == null) {
    return null;
  }

  return {
    enabled: true,
    lta_period: String(ltaPeriod ?? ''),
    lta_sectors_allowed: ltaSectors != null ? String(ltaSectors) : '',
  };
}

export function mapLtaMetadataToSectorsPreset(
  metadata: TravelPolicyLtaMetadata | null | undefined,
): SectorsPolicyFormValue | null {
  return mapLtaFieldsToSectorsPreset(metadata);
}

export function buildLtaFieldsFromSectorsForm(
  sectors: SectorsPolicyFormValue | null | undefined,
): Pick<TravelPolicyLtaMetadata, 'lta_period' | 'lta_sectors_allowed'> | undefined {
  const values = omitWhenCardDisabled(sectors);
  if (!values) {
    return undefined;
  }

  const result: Pick<TravelPolicyLtaMetadata, 'lta_period' | 'lta_sectors_allowed'> = {};
  const ltaPeriod = String(values.lta_period ?? '').trim();
  const sectorsAllowed = Number(values.lta_sectors_allowed);

  if (ltaPeriod) {
    result.lta_period = ltaPeriod;
  }

  if (!Number.isNaN(sectorsAllowed) && sectorsAllowed > 0) {
    result.lta_sectors_allowed = sectorsAllowed;
  }

  return result.lta_period || result.lta_sectors_allowed != null ? result : undefined;
}

export function buildLtaMetadataFromSectorsForm(
  sectors: SectorsPolicyFormValue | null | undefined,
): TravelPolicyLtaMetadata | undefined {
  return buildLtaFieldsFromSectorsForm(sectors);
}
