export const mix = (a: number, b: number, t: number) => a + (b - a) * t;
export function smooth(start: number, end: number, value: number) {
  const x = Math.max(0, Math.min(1, (value - start) / (end - start)));
  return x * x * (3 - 2 * x);
}

export function framing(progress: number, width: number, height: number) {
  const aspect = width / height;
  const portrait = aspect <= 1.1;
  const fraction = portrait ? Math.min(.436, aspect * .857) : Math.min(.765, aspect * .505);
  const orbitDistance = 4;
  const initialSpan = 2 * Math.sqrt((orbitDistance - 1) / (orbitDistance + 1)) / fraction;
  const radians = Math.PI / 180;
  // Span is the vertical extent at the point under the camera, in Earth radii.
  // Interpolating it logarithmically makes a kilometre feel the same at each scale.
  const path = [
    { lon: -16, lat: 18, span: initialSpan, x: portrait ? .50 : .711, y: portrait ? .323 : .504 },
    { lon: -3.8, lat: 40, span: radians * Math.max(17, 15 / aspect), x: portrait ? .5 : .675, y: portrait ? .335 : .50 },
    { lon: -15.85, lat: 28.36, span: radians * Math.max(3.75, (portrait ? 5.85 : 9.3) / aspect), x: portrait ? .5 : .615, y: portrait ? .328 : .56 },
    { lon: -17.846, lat: 28.65, span: radians * (portrait ? 1.09 : .63), x: portrait ? .5 : .304, y: portrait ? .292 : .5 },
  ];
  const segment = Math.min(2, Math.floor(progress));
  const a = path[segment], b = path[segment + 1];
  const t = smooth(.025, .975, progress - segment);
  // Pan early enough that the next subject never leaves the frame during a dive.
  const aim = 1 - Math.pow(1 - t, segment === 0 ? 1.65 : 2.45);
  const span = Math.exp(mix(Math.log(a.span), Math.log(b.span), t));
  const distance = 1 + (orbitDistance - 1) * Math.pow(span / initialSpan, .72);
  return {
    width, height, span, distance, progress,
    x: mix(a.x, b.x, t), y: mix(a.y, b.y, t),
    lon: mix(a.lon, b.lon, aim), lat: mix(a.lat, b.lat, aim),
    radius: height * Math.sqrt((distance - 1) / (distance + 1)) / span,
  };
}
export type Frame = ReturnType<typeof framing>;

// Approximate subsolar point, including seasonal tilt and equation of time.
export function sunPosition(now: Date) {
  const preview = new URLSearchParams(location.search).get('luz');
  const hours = preview === 'dia' ? 13 : preview === 'noche' ? 1
    : now.getUTCHours() + now.getUTCMinutes() / 60;
  const day = (now.getTime() - Date.UTC(now.getUTCFullYear(), 0, 0)) / 86400000;
  const b = 2 * Math.PI * (day - 81) / 364;
  const equation = 9.87 * Math.sin(2 * b) - 7.53 * Math.cos(b) - 1.5 * Math.sin(b);
  const declination = .4091 * Math.sin(b);
  const lon = ((12 - hours) * 15 - equation / 4) * Math.PI / 180;
  return {
    x: Math.cos(declination) * Math.cos(lon),
    y: Math.sin(declination),
    z: -Math.cos(declination) * Math.sin(lon),
  };
}
