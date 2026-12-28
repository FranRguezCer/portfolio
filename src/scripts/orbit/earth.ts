import {
  DataTexture, LinearFilter, LinearMipmapLinearFilter, Mesh, PerspectiveCamera, RedFormat,
  RepeatWrapping, Scene, ShaderMaterial, SphereGeometry, Texture, TextureLoader, Vector3, WebGLRenderer,
} from 'three';
import fragmentShader from './earth.frag?raw';
import { smooth, type Frame, type sunlight } from './view';

const vertexShader = `
  varying vec2 vMap;
  varying vec3 vSurface;
  varying vec3 vNormal;
  varying vec3 vEye;

  void main() {
    vMap = uv;
    vSurface = position;
    vNormal = normalMatrix * normal;
    vec4 point = modelViewMatrix * vec4(position, 1.);
    vEye = -point.xyz;
    gl_Position = projectionMatrix * point;
  }
`;

// Clouds and light intensity need a single channel. Keeping them in R8 saves
// three quarters of their GPU memory, including the mipmaps used in the zoom.
function intensity(source: Texture): Texture {
  const image = source.image as HTMLImageElement;
  const canvas = document.createElement('canvas');
  const width = canvas.width = image.naturalWidth;
  const height = canvas.height = image.naturalHeight;
  const context = canvas.getContext('2d');
  if (!context) return source;
  context.drawImage(image, 0, 0);
  const data = context.getImageData(0, 0, width, height).data;
  const pixels = new Uint8Array(width * height);
  for (let i = 0; i < pixels.length; i++) pixels[i] = data[4 * i];
  canvas.width = canvas.height = 0;
  const texture = new DataTexture(pixels, width, height, RedFormat);
  texture.generateMipmaps = true;
  texture.flipY = true;
  texture.minFilter = LinearMipmapLinearFilter;
  texture.magFilter = LinearFilter;
  texture.needsUpdate = true;
  return texture;
}

export async function createGlobe(canvas: HTMLCanvasElement, wake: () => void) {
  const renderer = new WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'high-performance' });
  const scene = new Scene();
  const camera = new PerspectiveCamera(35, 1, .005, 8);
  const loader = new TextureLoader();
  const load = (name: string) => loader.loadAsync(import.meta.env.BASE_URL + 'orbit/' + name + '.webp');
  const [world, night, clouds] = await Promise.all([
    load('world'), load('world-night').then(intensity), load('clouds').then(intensity),
  ]);
  clouds.wrapS = clouds.wrapT = RepeatWrapping;
  const empty = new Texture();
  const uniforms = {
    world: { value: world }, worldNight: { value: night }, clouds: { value: clouds },
    spain: { value: empty }, spainNight: { value: empty },
    islands: { value: empty }, islandsNight: { value: empty },
    palma: { value: empty }, palmaNight: { value: empty },
    tenerife: { value: empty }, laguna: { value: empty }, barcelona: { value: empty },
    studyReady: { value: new Vector3() }, degrees: { value: 0 },
    sun: { value: new Vector3() }, daylight: { value: 0 }, zoom: { value: 0 }, drift: { value: 0 },
    ready: { value: new Vector3() },
  };
  const shader = new ShaderMaterial({ vertexShader, fragmentShader, uniforms });
  const globe = new Mesh(new SphereGeometry(1, 384, 192), shader);
  scene.add(globe);

  // Upload regional textures only as we approach them, with a soft transition.
  const maps = ['spain', 'islands', 'palma', 'tenerife', 'laguna', 'barcelona'] as const;
  const thresholds = [.02, .65, 1.65, 3.78, 4.65, 6.55];
  const retryAfter = maps.map(() => 0);
  const loaded = maps.map(() => Infinity);
  function requestMap(i: number) {
    if (performance.now() < retryAfter[i]) return;
    retryAfter[i] = Infinity;
    const name = maps[i];
    Promise.all([load(name), i < 3 ? load(name + '-night').then(intensity) : undefined]).then(([color, lights]) => {
      uniforms[name].value = color;
      if (lights) uniforms[(name + 'Night') as 'spainNight' | 'islandsNight' | 'palmaNight'].value = lights;
      loaded[i] = performance.now();
      wake();
    }).catch(() => { retryAfter[i] = performance.now() + 30_000; });
  }

  let width = 0, height = 0;
  let lastTime = 0;
  return (frame: Frame, time: number, reduced: boolean, sun: ReturnType<typeof sunlight>) => {
    const { distance, span, x, y, lat, lon, progress } = frame;
    if (width !== frame.width || height !== frame.height) {
      width = frame.width;
      height = frame.height;
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2, Math.sqrt(3_200_000 / (width * height))));
      renderer.setSize(width, height, false);
    }
    uniforms.sun.value.set(sun.x, sun.y, sun.z);
    // Ease in the forecast if it arrives after the first frame.
    const fade = lastTime ? 1 - Math.exp(-(time - lastTime) / 900) : 1;
    uniforms.daylight.value += (sun.daylight - uniforms.daylight.value) * fade;
    lastTime = time;
    for (let i = 0; i < maps.length; i++) {
      if (progress >= thresholds[i]) requestMap(i);
      const readiness = i < 3 ? uniforms.ready : uniforms.studyReady;
      readiness.value.setComponent(i % 3, smooth(0, 360, time - loaded[i]));
    }
    const drift = reduced ? 0 : time * .00000058;
    uniforms.drift.value = drift % 1;
    uniforms.zoom.value = frame.zoom;
    uniforms.degrees.value = span * 180 / Math.PI;
    const turn = Math.sin(drift * 62) * 2.4 * (1 - smooth(0, .6, frame.zoom));
    globe.rotation.set(lat * Math.PI / 180, -(90 + lon + turn) * Math.PI / 180, 0, 'XYZ');
    camera.position.z = distance;
    camera.fov = 2 * Math.atan(span / (2 * (distance - 1))) * 180 / Math.PI;
    camera.setViewOffset(width, height, (.5 - x) * width, (.5 - y) * height, width, height);
    renderer.render(scene, camera);
    return loaded.some(stamp => Number.isFinite(stamp) && time - stamp < 380);
  };
}
