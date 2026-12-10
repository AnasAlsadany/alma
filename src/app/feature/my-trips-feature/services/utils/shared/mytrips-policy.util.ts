export function resolveInPolicy(
  policyStatus: string | undefined,
  isInPolicy: boolean | undefined,
): boolean {
  if (typeof isInPolicy === 'boolean') {
    return isInPolicy;
  }

  const normalized = (policyStatus ?? '').trim().toLowerCase();
  if (!normalized) {
    return true;
  }

  return normalized === 'in policy' || normalized === 'in-policy';
}

export function resolveRefundPolicyLabel(isRefundable: boolean | null | undefined): string {
  return isRefundable === false ? 'Non-Refundable' : 'Refundable';
}

export function resolvePolicyStatusLabel(isInPolicy: boolean | undefined): string {
  return isInPolicy ? 'In Policy' : 'Out of Policy';
}
