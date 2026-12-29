// Use the same raster for the preload, CSS fallback and WebGL texture.
export const largeMapViewport = '(min-width: 761px) and (min-height: 521px)';
const compact = typeof window !== 'undefined' && !window.matchMedia(largeMapViewport).matches;
const shared = new Set(['palma', 'palma-night', 'tenerife', 'islands-night']);

export function mapUrl(name: string) {
  const folder = compact && !shared.has(name) ? 'orbit/compact/' : 'orbit/';
  return import.meta.env.BASE_URL + folder + name + '.webp';
}
