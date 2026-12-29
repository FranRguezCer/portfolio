export const mix = (a: number, b: number, t: number) => a + (b - a) * t;
export const finalStage = 11;
export const moonRadius = .273;
const closingSize = (w: number, h: number) => Math.min(h * .348, w * .394);
export const anchieta = { lon: -16.3209, lat: 28.4818 };
export const uoc = { lon: 2.1946, lat: 41.4066 };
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
  const islands = {
    lon: -17.04, lat: 28.50, span: radians * Math.max(1.45, (portrait ? 2.18 : 3.36) / aspect),
    x: portrait ? .5 : .665, y: portrait ? .34 : .5,
  };
  const online = {
    lon: -7.8, lat: 35, span: radians * Math.max(portrait ? 33 : height < 540 ? 24 : 20, (portrait ? 23.8 : 32) / aspect),
    x: portrait ? .5 : .626, y: portrait ? .327 : .5,
  };
  const home = { lon: -17.846, lat: 28.65, span: radians * (portrait ? 1.18 : .63), x: portrait ? .5 : .304, y: portrait ? .275 : .5 };
  // Keep the opening lens on the way out. Beyond the first shot, pull the
  // camera back until the Earth and the Moon both fit in the frame.
  const closingDiameter = closingSize(width,height) / height;
  const closingDistance = Math.sqrt(1 + (orbitDistance ** 2 - 1) * (fraction / closingDiameter) ** 2);
  const path = [
    { lon: -16, lat: 18, span: initialSpan, x: portrait ? .50 : .72, y: portrait ? .315 : .504 },
    { lon: -3.8, lat: 40, span: radians * Math.max(17, 15 / aspect), x: portrait ? .5 : .675, y: portrait ? .335 : .50 },
    { lon: -15.85, lat: 28.36, span: radians * Math.max(3.75, (portrait ? 5.85 : 9.3) / aspect), x: portrait ? .5 : .615, y: portrait ? .328 : .56 },
    home,
    { lon: -17.846, lat: 28.65, span: radians * (portrait ? Math.max(.88, .345 / aspect) : .535), x: .5, y: .5 },
    islands,
    { ...anchieta, span: radians * (portrait ? .29 : .208), x: portrait ? .30 : .544, y: portrait ? .35 : .50 },
    online,
    { ...uoc, span: radians * (portrait ? .173 : .137), x: portrait ? .30 : .553, y: portrait ? .35 : .50 },
    { lon: -17.846, lat: 28.65, span: radians * (portrait ? Math.max(.74, .36 / aspect) : .52), x: .5, y: .5 },
    home,
    { lon: -16, lat: 18, span: initialSpan * (closingDistance - 1) / (orbitDistance - 1),
      x: .5, y: !portrait && height <= 460 ? .511 : .534 },
  ];
  const segment = Math.min(finalStage - 1, Math.floor(progress));
  let a = path[segment], b = path[segment + 1];
  let t = smooth(0, 1, progress - segment);
  // Return to the Canaries before following the virtual connection. Pull back
  // over the peninsula on the way home, keeping both flights reversible.
  if (segment === 6 || segment === 8) {
    const split = segment === 6 ? 6.43 : 8.44;
    const via = segment === 6 ? { ...station, x: .5, y: .5, span: radians * (portrait ? 2.45 : 1.68) } : online;
    if (progress < split) { b = via; t = smooth(segment, split, progress); }
    else { a = via; t = smooth(split, segment+1, progress); }
  }
  // Recenter La Palma before the final close-up so its coastline stays in view.
  const pan = segment === 3 ? smooth(3, 3.68, progress) : t;
  const zoom = segment === 3 ? smooth(3.28, 4, progress) : t;
  const span = Math.exp(mix(Math.log(a.span), Math.log(b.span), zoom));
  // Traverse most of the distance when the camera is high above the islands.
  const aim = segment < 4 ? 1 - Math.pow(1 - t, [1.55, 1.8, 2.15, 1][segment])
    : Math.abs(b.span - a.span) < .00001 ? t : (span - a.span) / (b.span - a.span);
  const distance = 1 + (orbitDistance - 1) * Math.pow(span / initialSpan, span > initialSpan ? 1 : .72);
  return {
    width, height, span, distance, progress,
    // Retrace the globe's light, cloud and texture transitions on departure.
    zoom: segment === finalStage - 1 ? 3 * (1 - t) : progress,
    x: mix(a.x, b.x, pan), y: mix(a.y, b.y, pan),
    lon: mix(a.lon, b.lon, aim), lat: mix(a.lat, b.lat, aim),
    radius: height * Math.sqrt((distance - 1) / (distance + 1)) / span,
  };
}
export type Frame = ReturnType<typeof framing>;

// Compress the lunar orbit for the composition. Project the same centre for
// the Three.js mesh and the accessible button, including during the pullback.
export function lunarOrbit(frame: Frame, phase: number) {
  const { width, height, distance, span } = frame;
  const radius = closingSize(width,height) / 2;
  const a = Math.min(3.12, width * .341 / radius);
  const b = Math.min(2.4, height * .255 / radius);
  const x = a * Math.cos(phase);
  const y = b * Math.sin(phase) + x * .14;
  const z = -.38 * Math.sin(phase);
  const pixels = height * (distance - 1) / ((distance - z) * span);
  return {
    x, y, z, left: frame.x * width + x * pixels, top: frame.y * height - y * pixels,
    diameter: 2 * moonRadius * pixels, opacity: smooth(.79,.955,frame.progress - (finalStage - 1)),
  };
}

// Project coordinates with the same spherical camera as the Three.js globe.
export function project(frame: Frame, location: { lon: number; lat: number }) {
  const rad = Math.PI / 180;
  const lon = rad * (location.lon - frame.lon);
  const lat = rad * location.lat, center = rad * frame.lat;
  const x = Math.cos(lat) * Math.sin(lon);
  const z = Math.cos(lat) * Math.cos(lon);
  const y = Math.sin(lat) * Math.cos(center) - z * Math.sin(center);
  const depth = frame.distance - (Math.sin(lat) * Math.sin(center) + z * Math.cos(center));
  const pixels = (frame.distance - 1) * frame.height / (frame.span * depth);
  return { x: frame.width * frame.x + x * pixels, y: frame.height * frame.y - y * pixels };
}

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
