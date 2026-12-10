import { EsimPolicy } from '../models/esim-catalog.model';

export interface EsimPolicySource {
  is_in_policy?: boolean;
  requires_approval?: boolean;
  policy?: EsimPolicy;
}

export function resolveEsimInPolicy(
  override: boolean | null | undefined,
  plan: EsimPolicySource | null | undefined,
  product: EsimPolicySource | null | undefined,
): boolean | null {
  return (
    override ??
    plan?.is_in_policy ??
    plan?.policy?.in_policy ??
    product?.is_in_policy ??
    product?.policy?.in_policy ??
    null
  );
}


export function resolveEsimRequiresApproval(
  ...sources: Array<EsimPolicySource | null | undefined>
): boolean {
  for (const source of sources) {
    if (!source) continue;

    if (source.policy?.requires_approval === true) {
      return true;
    }

    if (source.requires_approval === true) {
      return true;
    }

    if (source.policy?.travelers?.some((traveler) => traveler.requires_approval)) {
      return true;
    }
  }

  return false;
}
