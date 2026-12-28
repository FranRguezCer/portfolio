import { finalStage } from './view';

export function scrollTarget(fraction: number) {
  return Math.max(0, Math.min(1, fraction)) * finalStage;
}

// Ease wheel and touch input continuously. Only deliberate jumps via the
// navigation controls use a longer camera move.
export function followScroll(position: number, target: number, elapsed: number, direct: boolean) {
  const gap = target - position;
  if (Math.abs(gap) < .0005) return target;
  const follow = Math.abs(gap) * (1 - Math.exp(-elapsed / (direct ? 125 : 85)));
  const step = Math.min(follow, elapsed / (direct ? 560 : 180));
  return position + Math.sign(gap) * step;
}
