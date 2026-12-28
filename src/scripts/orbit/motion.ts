// Each leg occupies roughly two viewport heights of native scroll. A flat
// section either side of each intermediate stop keeps text and camera still.
const rest = .17;
const pauseMs = 1400;
const legMs = 1350;

export function scrollTarget(fraction: number) {
  const raw = Math.max(0, Math.min(1, fraction)) * 3;
  const leg = Math.min(2, Math.floor(raw));
  const start = leg === 0 ? 0 : leg + rest;
  const end = leg === 2 ? 3 : leg + 1 - rest;
  return leg + Math.max(0, Math.min(1, (raw - start) / (end - start)));
}

export class JourneyMotion {
  position: number;
  private resumeAt = 0;
  private direction = 0;

  constructor(initial: number) {
    this.position = initial;
  }

  // Follow the scroll without blocking input. A fast flick still lands on
  // each chapter. Reversing or choosing a destination releases the hold.
  advance(target: number, time: number, elapsed: number, direct: boolean, reduced: boolean) {
    if (reduced) {
      this.resumeAt = 0;
      this.position = Math.round(target);
      return this.position;
    }
    const gap = target - this.position;
    const direction = Math.sign(gap);
    if (direct || (direction !== 0 && direction !== this.direction)) this.resumeAt = 0;
    if (!gap || time < this.resumeAt) return this.position;

    const follow = Math.abs(gap) * (1 - Math.exp(-elapsed / 165));
    const step = Math.min(follow, elapsed / (direct ? 720 : legMs));
    const next = Math.abs(gap) < .001 ? target : this.position + direction * step;
    const stop = direction > 0 ? Math.floor(this.position) + 1 : Math.ceil(this.position) - 1;
    if (!direct && stop > 0 && stop < 3 && (next - stop) * direction >= 0) {
      this.direction = direction;
      this.resumeAt = time + pauseMs;
      this.position = stop;
    } else {
      this.position = next;
    }
    return this.position;
  }
}
