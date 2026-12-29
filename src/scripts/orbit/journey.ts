import { initLocal } from './local';
import { followScroll, resumeFlight, scrollTarget } from './motion';
import { finalStage, framing, smooth, sunlight, type Frame } from './view';
import { initWork } from './work';
import { initEducation } from './education';
import { initFinale } from './finale';

const viewport = document.querySelector<HTMLElement>('.viewport')!;
const canvas = document.querySelector<HTMLCanvasElement>('#earth')!;
const stars = document.querySelector<HTMLCanvasElement>('#stars')!;
const air = document.querySelector<HTMLElement>('#air')!;
const shade = document.querySelector<HTMLElement>('#shade')!;
const fallback = document.querySelector<HTMLElement>('#fallback')!;
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');
const chapters = Array.from(document.querySelectorAll<HTMLElement>('.chapter'));
const buttons = Array.from(document.querySelectorAll<HTMLButtonElement>('.steps button'));
const itinerary = document.querySelector<HTMLButtonElement>('#itinerary')!;
const stopName = document.querySelector<HTMLElement>('.stop-name')!;
const stops = document.querySelector<HTMLDialogElement>('#stops')!;
const entries = [...stops.querySelectorAll<HTMLButtonElement>('li button')];
const advance = document.querySelector<HTMLButtonElement>('#advance')!;
const dialog = document.querySelector<HTMLDialogElement>('dialog[aria-labelledby="credits"]')!;
const work = initWork(wake);
const showEducation = initEducation(go);
const finale = initFinale(wake);
const local = document.querySelector<HTMLElement>('#local')!;
const { showLocal, getSunTimes } = initLocal();
const preview = new URLSearchParams(location.search).get('luz');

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
    { name: 'laguna', west: -16.56, north: 28.64, dx: .52, dy: .32 },
    { name: 'barcelona', west: 1.99, north: 41.52, dx: .41, dy: .24 },
  ];
  const map = maps[[0,1,2,3,3,2,4,1,5,3,3,0][stage]];
  const sy = height * Math.PI / (180 * span);
  const sx = sy * Math.cos(lat * Math.PI / 180);
  const globe = stage === 0 || stage === finalStage;
  fallback.className = globe ? 'visible globe' : 'visible';
  const base = import.meta.env.BASE_URL + 'orbit/' + map.name;
  fallback.style.backgroundImage = 'url("' + base + '.webp")';
  fallback.style.setProperty('--lights', stage === 6 || stage === 8 ? 'none' : 'url("' + base + '-night.webp")');
  fallback.style.backgroundSize = globe ? '' : map.dx * sx + 'px ' + map.dy * sy + 'px';
  fallback.style.backgroundPosition = globe ? '' : (width * x - (lon - map.west) * sx) + 'px ' + (height * y - (map.north - lat) * sy) + 'px';
  fallback.style.width = fallback.style.height = globe ? 2 * radius + 'px' : '100%';
  fallback.style.transform = globe ? 'translate(' + (width * x - radius) + 'px,' + (height * y - radius) + 'px)' : '';
}

let active = -1;
let width = 0, height = 0, distance = 1;
let fraction = 0;
let destination: number | undefined;
let rest = 0;
let settleTimer = 0;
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
  fraction = window.scrollY / distance;
  const position = scrollTarget(fraction);
  const target = reduced ? Math.round(position) : resumeFlight(position, rest);
  if (destination !== undefined && Math.abs(target - destination) * distance > finalStage) destination = undefined;
  const elapsed = Math.min(32, time - lastFrame);
  lastFrame = time;
  progress = reduced ? target : followScroll(progress, target, elapsed, destination !== undefined);
  if (progress === target) destination = undefined;
  const frame = framing(progress, width, height);
  if (progress !== previousProgress) {
    updateStory(frame, reduced);
    previousProgress = progress;
  }
  const sun = sunlight(Date.now(), getSunTimes(), preview);
  if (!draw || contextLost) {
    fallback.style.setProperty('--night', String(1 - sun.daylight));
  }
  const moon = finale.orbit(frame,time,reduced);
  const fading = !contextLost && draw?.(frame, time, reduced, sun, moon);
  if ((!reduced && progress !== target) || fading) wake();
  else if (!document.hidden && !document.querySelector('dialog[open]')) {
    const still = reduced || ((!draw || contextLost) && !moon);
    // Reserve the full frame rate for scrolling and slow down idle cloud drift.
    idle = window.setTimeout(wake, still ? 5_000 : frame.zoom < .65 ? 32 : 85);
  }
}

function updateStory(frame: Frame, reduced: boolean) {
  const { progress } = frame;
  const stage = Math.round(progress);
  if (stage !== active) {
    active = stage;
    chapters.forEach((element, i) => {
      element.inert = i !== stage;
    });
    for (const list of [buttons, entries]) {
      list.forEach((button, i) => {
        if (i === stage) button.setAttribute('aria-current', 'step');
        else button.removeAttribute('aria-current');
      });
    }
    document.querySelector('#step')!.textContent = String(stage + 1);
    stopName.textContent = entries[stage].textContent;
    advance.classList.toggle('island', stage === 3);
    advance.classList.toggle('work', stage === 4);
    advance.classList.toggle('end', stage === finalStage);
    showLocal(stage);
  }
  chapters.forEach((element, i) => {
    const delta = i - progress;
    const alpha = 1 - smooth(i === 3 && delta < 0 ? .08 : .26, .5, Math.abs(delta));
    element.style.setProperty('--reveal', String(alpha));
    const rise = Math.sign(delta) * smooth(.05, .55, Math.abs(delta)) * 24;
    element.style.setProperty('--rise', reduced ? '0px' : rise + 'px');
    if (i === stage) local.style.opacity = String(alpha);
  });
  const visibility = 1 - smooth(.15, .75, frame.zoom);
  air.style.opacity = String(visibility);
  if (visibility > 0) {
    air.style.setProperty('--center', width * frame.x + 'px ' + height * frame.y + 'px');
    air.style.setProperty('--halo', frame.radius * 1.4 + 'px');
    stars.style.transform = 'scale(' + (1 + frame.zoom * .12) + ')';
  }
  const arrivalShade = smooth(.22,.83,progress) * (1 - smooth(3.12,3.64,progress));
  const contactShade = smooth(9.2,9.87,progress) * (1 - smooth(10.12,10.65,progress));
  shade.style.setProperty('--map', String(arrivalShade + contactShade));
  shade.style.setProperty('--veil', 100 * (1 - smooth(2.07, 2.59, progress)) + '%');
  const east = smooth(2.23, 2.78, progress) * (1 - smooth(3.12,3.55,progress));
  shade.style.setProperty('--east', 100 * Math.max(east, contactShade) + '%');
  showEducation(frame);
  finale.update(frame);
  work.update(frame);
  if (!draw || contextLost) showFallback(progress >= 3 && progress <= 4 ? frame : framing(stage, width, height), stage);
}

function resize() {
  previousProgress = -1;
  width = viewport.clientWidth;
  height = viewport.clientHeight;
  const nextDistance = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
  // Keep the same point in the trip if a rotation changes the page height.
  if (active >= 0 && distance !== nextDistance) {
    window.scrollTo({ top: fraction * nextDistance, behavior: 'instant' });
  }
  distance = nextDistance;
  starfield(width, height);
  wake();
}

function go(stage: number) {
  clearTimeout(settleTimer);
  rest = stage;
  destination = stage;
  // The camera handles easing, so avoid a second browser scroll animation.
  window.scrollTo({ top: distance * stage / finalStage, behavior: 'instant' });
  wake();
}

document.addEventListener('pp:lang', () => {
  if (active >= 0) stopName.textContent = entries[active].textContent;
  previousProgress = -1;
  wake();
});
buttons.forEach((el, i) => el.addEventListener('click', () => go(i)));
itinerary.addEventListener('click', () => {
  stops.showModal();
  entries[active]?.focus();
});
entries.forEach((entry, i) => entry.addEventListener('click', () => {
  stops.close();
  go(i);
}));
advance.addEventListener('click', () => go((active + 1) % buttons.length));
document.querySelector('#restart')!.addEventListener('click', () => go(0));
document.querySelector('.info')!.addEventListener('click', () => dialog.showModal());
for (const panel of [dialog, stops]) {
  panel.addEventListener('close', wake);
  panel.addEventListener('click', e => {
    if (e.target !== panel) return;
    const box = panel.getBoundingClientRect();
    if (e.clientX < box.left || e.clientX > box.right || e.clientY < box.top || e.clientY > box.bottom) panel.close();
  });
}
window.addEventListener('scroll', () => {
  wake();
  clearTimeout(settleTimer);
  if (!reduceMotion.matches) {
    settleTimer = window.setTimeout(() => {
      rest = scrollTarget(window.scrollY / distance);
      wake();
    }, 240);
  }
}, { passive: true });
const routes = new Map([['#experiencia',4], ['#formacion',5], ['#ull',6], ['#uoc',8],
  ['#cursos',9], ['#contacto',10], ['#cv',finalStage],
  ['#sistemas-destacados',4], ['#experience',4], ['#education',5], ['#contact',10]]);
function visitHash() {
  const step = routes.get(location.hash);
  if (step !== undefined) go(step);
}
window.addEventListener('hashchange', visitHash);
window.addEventListener('keydown', event => {
  if (!document.querySelector('dialog[open]') && (event.key === 'Home' || event.key === 'End')) {
    destination = event.key === 'Home' ? 0 : finalStage;
  }
});
window.addEventListener('resize', resize);
document.addEventListener('visibilitychange', wake);
reduceMotion.addEventListener('change', resize);
canvas.addEventListener('webglcontextlost', () => { contextLost = true; previousProgress = -1; wake(); });
canvas.addEventListener('webglcontextrestored', () => {
  contextLost = false;
  fallback.className = '';
  wake();
});
resize();
visitHash();
let progress = scrollTarget(window.scrollY / distance);
if (canvas.getContext('webgl2', { alpha: true, antialias: true, powerPreference: 'high-performance' })) {
  import('./earth')
    .then(module => module.createGlobe(canvas, wake))
    .then(renderGlobe => { draw = renderGlobe; fallback.className = ''; wake(); })
    .catch(error => console.warn('Static map fallback', error));
}
