export const mix = (a: number, b: number, t: number) => a + (b - a) * t;
export const finalStage = 4;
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
    { lon: -17.846, lat: 28.65, span: radians * (portrait ? 1.18 : .63), x: portrait ? .5 : .304, y: portrait ? .275 : .5 },
    { lon: -17.846, lat: 28.65, span: radians * (portrait ? Math.max(.88, .345 / aspect) : .535), x: .5, y: .5 },
  ];
  const segment = Math.min(finalStage - 1, Math.floor(progress));
  const a = path[segment], b = path[segment + 1];
  const t = smooth(0, 1, progress - segment);
  // Pan early enough that the next subject never leaves the frame during a dive.
  const aim = 1 - Math.pow(1 - t, [1.55, 1.8, 2.15, 1][segment]);
  // Recenter La Palma before the final close-up so its coastline stays in view.
  const pan = segment === 3 ? smooth(3, 3.68, progress) : t;
  const zoom = segment === 3 ? smooth(3.28, 4, progress) : t;
  const span = Math.exp(mix(Math.log(a.span), Math.log(b.span), zoom));
  const distance = 1 + (orbitDistance - 1) * Math.pow(span / initialSpan, .72);
  return {
    width, height, span, distance, progress,
    x: mix(a.x, b.x, pan), y: mix(a.y, b.y, pan),
    lon: mix(a.lon, b.lon, aim), lat: mix(a.lat, b.lat, aim),
    radius: height * Math.sqrt((distance - 1) / (distance + 1)) / span,
  };
}
export type Frame = ReturnType<typeof framing>;

export type SunTimes = { sunrise: number; sunset: number };
const hour = 3_600_000;
const twilight = hour / 2;
export const station = { lat: 28.6835, lon: -17.7642 };

// All instants are UTC milliseconds, independent of the visitor's time zone.
export function sunlight(now: number, times?: SunTimes, preview?: string | null) {
  const midnight = Math.floor(now / (24 * hour)) * 24 * hour;
  const day = (now - Date.UTC(new Date(now).getUTCFullYear(), 0, 0)) / (24 * hour);
  const b = 2 * Math.PI * (day - 81) / 364;
  const equation = 9.87 * Math.sin(2 * b) - 7.53 * Math.cos(b) - 1.5 * Math.sin(b);
  const declination = .4091 * Math.sin(b);
  // If the forecast is missing or stale, estimate sunrise and sunset at
  // Santa Cruz using the conventional -0.833° apparent horizon.
  if (!times || times.sunset <= times.sunrise || Math.abs((times.sunrise + times.sunset) / 2 - now) > 15 * hour) {
    const latitude = station.lat * Math.PI / 180;
    const noon = midnight + (12 - station.lon / 15 - equation / 60) * hour;
    const angle = Math.acos((Math.sin(-.833 * Math.PI / 180) - Math.sin(latitude) * Math.sin(declination))
      / (Math.cos(latitude) * Math.cos(declination)));
    const halfDay = angle * 12 * hour / Math.PI;
    times = { sunrise: noon - halfDay, sunset: noon + halfDay };
  }
  const { sunrise, sunset } = times;
  const solarNoon = (sunrise + sunset) / 2;
  const instant = preview === 'dia' ? solarNoon
    : preview === 'noche' ? solarNoon - 12 * hour
    : preview === 'amanecer' ? sunrise
    : preview === 'atardecer' ? sunset : now;
  const hours = (instant - midnight) / hour;
  const lon = ((12 - hours) * 15 - equation / 4) * Math.PI / 180;
  return {
    daylight: smooth(-twilight, twilight, Math.min(instant - sunrise, sunset - instant)),
    x: Math.cos(declination) * Math.cos(lon),
    y: Math.sin(declination),
    z: -Math.cos(declination) * Math.sin(lon),
  };
}
