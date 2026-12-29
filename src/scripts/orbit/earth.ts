import {
  AmbientLight, DataTexture, DirectionalLight, LinearFilter, LinearMipmapLinearFilter, Mesh,
  MeshPhongMaterial, PerspectiveCamera, RedFormat, SRGBColorSpace,
  RepeatWrapping, Scene, ShaderMaterial, SphereGeometry, Texture, TextureLoader, Vector3, WebGLRenderer,
} from 'three';
import fragmentShader from './earth.frag?raw';
import { mapUrl } from './maps';
import { finalStage, moonRadius, smooth, type Frame, type lunarOrbit, type sunlight } from './view';

const vertexShader = `
  varying vec2 geo;
  varying vec3 vSurface;
  varying vec3 vNormal;
  varying vec3 vEye;

  void main() {
    // Interpolate degrees near the local origin to retain street-level precision.
    geo = (uv - .5) * vec2(360., 180.);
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

async function load(name: string) {
  const image = new Image();
  image.src = mapUrl(name);
  await image.decode();
  const texture = new Texture(image);
  texture.needsUpdate = true;
  return texture;
}

export async function createGlobe(canvas: HTMLCanvasElement, wake: () => void) {
  const renderer = new WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'high-performance' });
  const scene = new Scene();
  const camera = new PerspectiveCamera(35, 1, .005, 24);
  const loader = new TextureLoader();
  const [world, night, clouds] = await Promise.all([
    load('world'), load('world-night').then(intensity), load('clouds').then(intensity),
  ]);
  // Keep the oblique edges of the globe sharp as the camera approaches.
  world.anisotropy = clouds.anisotropy = Math.min(4, renderer.capabilities.getMaxAnisotropy());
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

  const moonButton = document.querySelector<HTMLButtonElement>('#moon')!;
  const moon = new Mesh(new SphereGeometry(moonRadius,96,64),
    new MeshPhongMaterial({ transparent: true, specular: 0x060607, shininess: 12, bumpScale: .055 }));
  moon.visible = false;
  moon.rotation.set(.03,-Math.PI/2,-.18,'XYZ');
  const key = new DirectionalLight(0xfffaf1, 3.75);
  key.position.set(-5.4,4.2,6.8);
  scene.add(moon,key,new AmbientLight(0xb9d8ff,.29));
  let lunarRequested = false;
  async function loadMoon() {
    lunarRequested = true;
    const base = import.meta.env.BASE_URL + 'orbit/';
    try {
      const [color,height] = await Promise.all([
        loader.loadAsync(base + 'moon.jpg'),
        loader.loadAsync(base + 'moon-height.jpg').catch(() => null),
      ]);
      color.colorSpace = SRGBColorSpace;
      moon.material.map = color;
      moon.material.bumpMap = height;
      moon.material.needsUpdate = true;
      moonButton.classList.add('ready');
      wake();
    } catch { /* The button retains its CSS lunar surface. */ }
  }

  // Upload regional textures only as we approach them, with a soft transition.
  const maps = ['spain', 'islands', 'palma', 'tenerife', 'laguna', 'barcelona'] as const;
  const ranges = [[.02, 10.98], [.65, 10.8], [1.65, 10.6], [3.78, 6.85], [4.65, 6.55], [6.55, 8.55]];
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
  let lastTime = 0, orbitTime = 0, cloudTime = 0;
  return (frame: Frame, time: number, reduced: boolean, sun: ReturnType<typeof sunlight>, pose?: ReturnType<typeof lunarOrbit>) => {
    const { distance, span, x, y, lat, lon, progress } = frame;
    if (width !== frame.width || height !== frame.height) {
      width = frame.width;
      height = frame.height;
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 3, Math.sqrt(5_760_000 / (width * height))));
      renderer.setSize(width, height, false);
    }
    uniforms.sun.value.set(sun.x, sun.y, sun.z);
    // Ease in the forecast if it arrives after the first frame.
    const fade = lastTime ? 1 - Math.exp(-(time - lastTime) / 900) : 1;
    uniforms.daylight.value += (sun.daylight - uniforms.daylight.value) * fade;
    // Accumulate visible time only. On the way down, ease back to the exact
    // geographic orientation before the first map or marker comes into view.
    const seconds = Math.min(100,time - lastTime) / 1000;
    const free = 1 - smooth(.01, .66, frame.zoom);
    if (!reduced) {
      orbitTime += seconds * free;
      cloudTime += seconds;
    }
    lastTime = time;
    for (let i = 0; i < maps.length; i++) {
      const [start, end] = ranges[i];
      if (progress >= start && progress <= end) requestMap(i);
      // The three local orthophotos occupy separate stretches of the flight.
      // Release them once well out of view, leaving room for a quick reversal.
      if (i >= 3 && Number.isFinite(loaded[i]) && (progress < start - .6 || progress > end + .6)) {
        const map = uniforms[maps[i]];
        map.value.dispose();
        map.value = empty;
        loaded[i] = Infinity;
        retryAfter[i] = 0;
      }
      const readiness = i < 3 ? uniforms.ready : uniforms.studyReady;
      readiness.value.setComponent(i % 3, smooth(0, 360, time - loaded[i]));
    }
    uniforms.drift.value = cloudTime;
    uniforms.zoom.value = frame.zoom;
    uniforms.degrees.value = span * 180 / Math.PI;
    const turn = reduced ? 0 : -16 * Math.sin(orbitTime * .052) * free;
    globe.rotation.set(lat * Math.PI / 180, -(90 + lon + turn) * Math.PI / 180, 0, 'XYZ');
    camera.position.z = distance;
    camera.fov = 2 * Math.atan(span / (2 * (distance - 1))) * 180 / Math.PI;
    camera.setViewOffset(width, height, (.5 - x) * width, (.5 - y) * height, width, height);
    if (!lunarRequested && progress >= finalStage - 1.8) void loadMoon();
    moon.visible = !!pose && !!moon.material.map;
    if (pose) {
      moon.position.set(pose.x,pose.y,pose.z);
      moon.material.opacity = pose.opacity;
    }
    renderer.render(scene, camera);
    return loaded.some(stamp => Number.isFinite(stamp) && time - stamp < 380);
  };
}
