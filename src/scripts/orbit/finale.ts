import { finalStage, smooth, type Frame } from './view';

function initResume(button: HTMLButtonElement, wake: () => void) {
  const dialog = document.querySelector<HTMLDialogElement>('#resume')!;
  const sheet = dialog.querySelector<HTMLElement>('.document')!;
  const file = dialog.querySelector<HTMLAnchorElement>('[download]')!;
  const status = sheet.querySelector('p')!;
  const error = sheet.querySelector('a')!;
  const zooms = [...dialog.querySelectorAll<HTMLButtonElement>('[data-zoom]')];
  let page: HTMLCanvasElement | undefined;
  let scale = 1;
  let request = 0;

  function zoom(next: number) {
    const previous = scale;
    scale = Math.min(3, Math.max(1, next));
    zooms[0].disabled = !page || scale === 1;
    zooms[1].disabled = !page || scale === 3;
    dialog.querySelector('output')!.textContent = 100 * scale + '%';
    if (!page) return;
    const cx = sheet.scrollLeft + sheet.clientWidth / 2;
    const cy = sheet.scrollTop + sheet.clientHeight / 2;
    page.style.width = scale * 100 + '%';
    sheet.scrollLeft = cx * scale/previous - sheet.clientWidth / 2;
    sheet.scrollTop = cy * scale/previous - sheet.clientHeight / 2;
  }
  zooms.forEach(control => control.addEventListener('click', () => zoom(scale + Number(control.dataset.zoom)*.25)));
  dialog.addEventListener('click', event => {
    if (event.target !== dialog) return;
    const box = dialog.getBoundingClientRect();
    if (event.clientX < box.left || event.clientX > box.right || event.clientY < box.top || event.clientY > box.bottom) dialog.close();
  });
  dialog.addEventListener('close', () => {
    request++;
    page?.remove();
    page = undefined;
    wake();
  });
  button.addEventListener('click', async () => {
    const ticket = ++request;
    const url = file.href;
    status.hidden = false;
    error.hidden = true;
    dialog.showModal();
    zoom(1);
    try {
      const { renderCV } = await import('./pdf');
      if (ticket !== request) return;
      const canvas = await renderCV(url);
      if (ticket !== request) return;
      page = canvas;
      canvas.setAttribute('role','img');
      canvas.setAttribute('aria-label','Francisco Rodríguez · CV · ' + document.documentElement.lang.toUpperCase());
      sheet.append(canvas);
      zoom(1);
      sheet.scrollTo(0,0);
    } catch (reason) {
      if (ticket !== request) return;
      console.warn('CV preview unavailable',reason);
      error.hidden = false;
    } finally {
      if (ticket === request) status.hidden = true;
    }
  });
}

export function initFinale(wake: () => void) {
  const contact = document.querySelector<HTMLElement>('#contact')!;
  const ending = document.querySelector<HTMLElement>('#farewell')!;
  const iss = ending.querySelector<HTMLButtonElement>('#iss')!;
  const tip = iss.querySelector<HTMLElement>('.iss-tip')!;
  const track = ending.querySelector<HTMLElement>('.iss-track')!;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let phase = .07, stamp = 0, pending = 0;
  let rx = 0, ry = 0, width = 0, height = 0, inset = 0;
  const tilt = -12 * Math.PI / 180;

  function locate() {
    const x = rx * Math.cos(phase), y = ry * Math.sin(phase);
    const left = width/2 + x * Math.cos(tilt) - y * Math.sin(tilt);
    const top = height*.54 + x * Math.sin(tilt) + y * Math.cos(tilt);
    iss.style.left = left + 'px';
    iss.style.top = top + 'px';
    iss.style.setProperty('--tilt', Math.cos(phase)*-12 + 'deg');
    iss.style.setProperty('--depth', String(1 + .14*Math.sin(phase)));
    iss.style.setProperty('--inset', Math.max(inset-left,Math.min(0,width-inset-left)) + 'px');
  }
  function run(now: number) {
    pending = 0;
    if (ending.hidden || reduced.matches || document.hidden || iss.matches(':hover,:focus-visible') || document.querySelector('dialog[open]')) return;
    phase += Math.min(60, now - stamp) * Math.PI / 34000;
    stamp = now;
    locate();
    pending = requestAnimationFrame(run);
  }
  function start() {
    if (pending || ending.hidden) return;
    stamp = performance.now();
    pending = requestAnimationFrame(run);
  }
  function measure() {
    inset = tip.offsetWidth/2 + 10;
    locate();
  }
  initResume(iss,wake);
  iss.addEventListener('pointerleave',start);
  iss.addEventListener('blur',start);
  document.addEventListener('visibilitychange',start);
  document.querySelectorAll('dialog').forEach(dialog => dialog.addEventListener('close',start));
  reduced.addEventListener('change',start);
  new ResizeObserver(measure).observe(tip);

  return (frame: Frame) => {
    const distance = Math.abs(frame.progress - (finalStage-1));
    contact.hidden = distance >= .5;
    contact.inert = distance > .35;
    contact.style.opacity = String(1-smooth(.11,.5,distance));
    const reveal = smooth(finalStage - .21,finalStage - .01,frame.progress);
    ending.hidden = !reveal;
    if (ending.hidden) return;
    ending.style.opacity = String(reveal);
    ending.inert = reveal < .35;
    width = frame.width;
    height = frame.height;
    rx = Math.min(.4368*height,.4212*width);
    ry = rx * .51;
    track.style.width = rx*2 + 'px';
    track.style.height = ry*2 + 'px';
    measure();
    start();
  };
}
