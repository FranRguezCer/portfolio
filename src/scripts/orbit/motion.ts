import { finalStage, smooth } from './view';

export function scrollTarget(fraction: number) {
  return Math.max(0, Math.min(1, fraction)) * finalStage;
}

// Keep the camera centred only very near a stop. The same scroll position
// always gives the same frame, even after a pause or a change of direction.
export function snapNearStop(position: number, pixelsPerLeg: number) {
  const stop = Math.round(position);
  const offset = position - stop;
  const radius = Math.min(.07, 32 / pixelsPerLeg);
  return stop + offset * smooth(radius, radius * 2, Math.abs(offset));
}

// Ease wheel and touch input continuously. Only deliberate jumps via the
// navigation controls use a longer camera move.
export function followScroll(position: number, target: number, elapsed: number, direct: boolean) {
  const gap = target - position;
  if (Math.abs(gap) < .0005) return target;
  const follow = Math.abs(gap) * (1 - Math.exp(-elapsed / (direct ? 125 : 85)));
  // The city-to-city flights cover a much larger change in scale. Limit
  // their peak velocity without adding a hold or changing scroll distance.
  const segment = Math.min(position,target);
  const flight = segment >= 6 && segment < 9;
  const leg = segment >= finalStage - 1 ? 1050 : flight ? (segment >= 8 ? 850 : 580) : direct ? 540 : 180;
  const step = Math.min(follow, elapsed / leg * Math.max(1, Math.abs(gap)));
  return position + Math.sign(gap) * step;
}
