import { finalStage } from './view';

export function scrollTarget(fraction: number) {
  return Math.max(0, Math.min(1, fraction)) * finalStage;
}

// At rest the camera completes a dissolve without changing native scroll.
// Spread the remaining flight over the distance to the next stop so a
// second swipe doesn't first pull the camera back to the half-faded frame.
export function resumeFlight(position: number, rest: number) {
  const stop = Math.round(rest);
  const direction = Math.sign(rest - stop);
  const distance = (position - stop) * direction;
  if (distance <= 0 || distance >= 1) return position;
  const offset = Math.abs(rest - stop);
  return stop + direction * Math.max(0, distance - offset) / (1 - offset);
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
