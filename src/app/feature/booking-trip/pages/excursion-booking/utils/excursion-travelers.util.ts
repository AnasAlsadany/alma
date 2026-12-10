/** Minimal traveler shape needed to build display labels. */
export interface TravelerLabelSource {
  id: string | number;
  name?: string;
  displayName?: string;
}

export function formatSelectedTravelersLabel(
  selectedIds: ReadonlyArray<string | number>,
  travelers: ReadonlyArray<TravelerLabelSource>,
): string {
  if (!selectedIds.length) {
    return '';
  }

  const byId = new Map(travelers.map((traveler) => [String(traveler.id), traveler]));
  const selected = selectedIds
    .map((id) => byId.get(String(id)))
    .filter((traveler): traveler is TravelerLabelSource => traveler != null);

  if (!selected.length) {
    const firstId = selectedIds[0];
    return selectedIds.length === 1 ? `#${firstId}` : `#${firstId} +${selectedIds.length - 1}`;
  }

  const firstName = (selected[0].name || selected[0].displayName || '').trim();
  const label = firstName || `#${selectedIds[0]}`;

  if (selectedIds.length === 1) {
    return label;
  }

  return `${label} +${selectedIds.length - 1}`;
}
