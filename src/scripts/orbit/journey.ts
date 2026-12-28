import { initLocal } from './local';
import { framing, smooth, type Frame } from './view';

const viewport = document.querySelector<HTMLElement>('.viewport')!;
const canvas = document.querySelector<HTMLCanvasElement>('#earth')!;
const stars = document.querySelector<HTMLCanvasElement>('#stars')!;
const air = document.querySelector<HTMLElement>('#air')!;
const shade = document.querySelector<HTMLElement>('#shade')!;
const fallback = document.querySelector<HTMLElement>('#fallback')!;
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');
const chapters = Array.from(document.querySelectorAll<HTMLElement>('.chapter'));
const buttons = Array.from(document.querySelectorAll<HTMLButtonElement>('.steps button'));
const advance = document.querySelector<HTMLButtonElement>('#advance')!;
const dialog = document.querySelector('dialog')!;
const local = document.querySelector<HTMLElement>('#local')!;
const showLocal = initLocal();

function starfield(width: number, height: number) {
  const scale = Math.min(window.devicePixelRatio, 2);
  stars.width = width * scale;
  stars.height = height * scale;
  const ctx = stars.getContext('2d')!;
  ctx.scale(scale, scale);
  let seed = 1987;
  const random = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  for (let i = 0; i < width * height / 390; i++) {
    const x = random() * width, y = random() * height;
    const power = random() ** 5;
    const radius = .22 + power * .81;
    const intensity = (.18 + .78 * random()) * (.35 + power * .65);
    const color = random() > .5 ? '196,219,255' : '242,246,255';
    if (power > .86) {
      const halo = ctx.createRadialGradient(x, y, 0, x, y, 6);
      halo.addColorStop(0, 'rgba(125,180,255,' + intensity * .28 + ')');
      halo.addColorStop(1, 'transparent');
      ctx.fillStyle = halo;
      ctx.fillRect(x - 6, y - 6, 12, 12);
    }
    ctx.fillStyle = 'rgba(' + color + ',' + intensity + ')';
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, Math.PI * 2);
    ctx.fill();
  }
}

// Use the same geographic target for a static view if WebGL is unavailable.
function showFallback(frame: Frame, stage: number) {
  const { width, height, radius, x, y, lon, lat, span } = frame;
  const maps = [
    { name: 'world', west: -180, north: 90, dx: 360, dy: 180 },
    { name: 'spain', west: -40, north: 65, dx: 60, dy: 55 },
    { name: 'islands', west: -23, north: 34, dx: 14, dy: 11 },
    { name: 'palma', west: -18.2, north: 28.95, dx: .7, dy: .6 },
  ];
  const map = maps[stage];
  const sy = height * Math.PI / (180 * span);
  const sx = sy * Math.cos(lat * Math.PI / 180);
  const globe = stage === 0;
  fallback.className = globe ? 'visible globe' : 'visible';
  fallback.style.backgroundImage = 'url("' + import.meta.env.BASE_URL + 'orbit/' + map.name + '.webp")';
  fallback.style.backgroundSize = globe ? '' : map.dx * sx + 'px ' + map.dy * sy + 'px';
  fallback.style.backgroundPosition = globe ? '' : (width * x - (lon - map.west) * sx) + 'px ' + (height * y - (map.north - lat) * sy) + 'px';
  fallback.style.width = fallback.style.height = globe ? 2 * radius + 'px' : '100%';
  fallback.style.transform = globe ? 'translate(' + (width * x - radius) + 'px,' + (height * y - radius) + 'px)' : '';
}

let active = -1;
let width = 0, height = 0, distance = 1;
let progress = 0;
let lastFrame = 0;
let animation = 0;
let idle = 0;
let draw: Awaited<ReturnType<typeof import('./earth').createGlobe>> | undefined;
let contextLost = false;
let previousProgress = -1;

function wake() {
  clearTimeout(idle);
  if (!animation && !document.hidden) animation = requestAnimationFrame(render);
}

function render(time: number) {
  animation = 0;
  const reduced = reduceMotion.matches;
  const target = Math.max(0, Math.min(3, window.scrollY / distance * 3));
  const elapsed = Math.min(60, time - lastFrame);
  lastFrame = time;
  progress = reduced ? Math.round(target) : progress + (target - progress) * (1 - Math.exp(-elapsed / 105));
  if (Math.abs(target - progress) < .00025) progress = target;
  const frame = framing(progress, width, height);
  if (progress !== previousProgress) {
    updateStory(frame, reduced);
    previousProgress = progress;
  }
  const fading = !contextLost && draw?.(frame, time, reduced);
  if ((!reduced && progress !== target) || fading) wake();
  else if (!document.hidden && draw && !contextLost) idle = window.setTimeout(wake, reduced ? 30_000 : 60);
}

function updateStory(frame: Frame, reduced: boolean) {
  const stage = Math.round(progress);
  if (stage !== active) {
    active = stage;
    chapters.forEach((element, i) => {
      element.setAttribute('aria-hidden', String(i !== stage));
      if (i === stage) buttons[i].setAttribute('aria-current', 'step');
      else buttons[i].removeAttribute('aria-current');
    });
    document.querySelector('#step')!.textContent = '0' + (stage + 1);
    advance.classList.toggle('end', stage === 3);
    showLocal(stage);
  }
  chapters.forEach((element, i) => {
    const delta = i - progress;
    const alpha = 1 - smooth(.25, .5, Math.abs(delta));
    element.style.setProperty('--reveal', String(alpha));
    element.style.setProperty('--rise', reduced ? '0px' : delta * 66 + 'px');
    if (i === stage) local.style.opacity = String(alpha);
  });
  const visibility = 1 - smooth(.15, .75, progress);
  air.style.opacity = String(visibility);
  if (visibility > 0) {
    air.style.setProperty('--center', width * frame.x + 'px ' + height * frame.y + 'px');
    air.style.setProperty('--halo', frame.radius * 1.4 + 'px');
    stars.style.transform = 'scale(' + (1 + progress * .12) + ')';
  }
  shade.style.setProperty('--map', String(smooth(.22, .83, progress)));
  shade.style.setProperty('--veil', 100 * (1 - smooth(2.07, 2.59, progress)) + '%');
  shade.style.setProperty('--east', 100 * smooth(2.23, 2.78, progress) + '%');
  if (!draw || contextLost) showFallback(framing(stage, width, height), stage);
}

function resize() {
  previousProgress = -1;
  width = viewport.clientWidth;
  height = viewport.clientHeight;
  distance = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
  starfield(width, height);
  wake();
}

function go(stage: number) {
  window.scrollTo({ top: distance * stage / 3, behavior: reduceMotion.matches ? 'instant' : 'smooth' });
}

function syncButtons() {
  document.querySelectorAll<HTMLButtonElement>('.seg button').forEach(button => {
    button.setAttribute('aria-pressed', String(button.dataset.lang === document.documentElement.lang));
  });
}

document.addEventListener('pp:lang', syncButtons);
syncButtons();
buttons.forEach((el, i) => el.addEventListener('click', () => go(i)));
advance.addEventListener('click', () => go((active + 1) % 4));
document.querySelector('#restart')!.addEventListener('click', () => go(0));
document.querySelector('.info')!.addEventListener('click', () => dialog.showModal());
dialog.addEventListener('click', e => {
  if (e.target === dialog && !dialog.matches(':hover')) dialog.close();
});
window.addEventListener('scroll', wake, { passive: true });
window.addEventListener('resize', resize);
document.addEventListener('visibilitychange', wake);
reduceMotion.addEventListener('change', wake);
canvas.addEventListener('webglcontextlost', () => { contextLost = true; previousProgress = -1; wake(); });
canvas.addEventListener('webglcontextrestored', () => {
  contextLost = false;
  fallback.className = '';
  wake();
});
resize();
progress = Math.min(3, window.scrollY / distance * 3);
if (canvas.getContext('webgl2', { alpha: true, antialias: true, powerPreference: 'high-performance' })) {
  import('./earth')
    .then(module => module.createGlobe(canvas, wake))
    .then(renderGlobe => { draw = renderGlobe; fallback.className = ''; wake(); })
    .catch(error => console.warn('Static map fallback', error));
}
