import { TrainTrip } from '../../services/models/train.model';

/**
 * Order: `segments[]` → outbound + `return_trip` → `child_segments` chain.
 */
export function flattenSegments(rootTrip: TrainTrip): TrainTrip[] {
  if (rootTrip.segments?.length) {
    return rootTrip.segments.slice();
  }
  const ret = rootTrip.return_trip;
  if (ret && typeof ret === 'object') {
    return [rootTrip, ret];
  }
  const result: TrainTrip[] = [];
  let current: TrainTrip | undefined = rootTrip;

  while (current) {
    result.push(current);
    current = current.child_segments ?? undefined;
  }

  return result;
}
