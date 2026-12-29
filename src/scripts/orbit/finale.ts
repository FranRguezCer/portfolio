import { finalStage, lunarOrbit, smooth, type Frame } from './view';

function initResume(wake: () => void) {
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
  async function openResume() {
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
  }
  document.querySelectorAll<HTMLElement>('[aria-controls="resume"]').forEach(trigger => {
    trigger.addEventListener('click', event => {
      if (trigger instanceof HTMLAnchorElement) {
        if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
        event.preventDefault();
      }
      void openResume();
    });
  });
}

export function initFinale(wake: () => void) {
  const contact = document.querySelector<HTMLElement>('#contact')!;
  const ending = document.querySelector<HTMLElement>('#farewell')!;
  const moon = ending.querySelector<HTMLButtonElement>('#moon')!;
  const tip = moon.querySelector<HTMLElement>('.moon-tip')!;
  let phase = .3;
  let previous = 0;
  let halfWidth = 0, halfHeight = 0;
  new ResizeObserver(() => {
    halfWidth = tip.offsetWidth / 2;
    halfHeight = tip.offsetHeight / 2;
    wake();
  }).observe(tip);
  initResume(wake);

  function orbit(frame: Frame, time: number, reduced: boolean) {
    if (ending.hidden) return;
    if (!reduced && !moon.matches(':hover,:focus-visible') && !document.querySelector('dialog[open]')) {
      phase += Math.min(80, time - previous) * Math.PI / 104000;
    }
    previous = time;
    const pose = lunarOrbit(frame,phase);
    const { left, top, diameter } = pose;
    moon.style.left = left + 'px';
    moon.style.top = top + 'px';
    moon.style.width = diameter + 'px';
    // Let the pill trail the Moon around the ellipse. Keep an 11px gap
    // to its rounded edge, even as the label shifts in from the screen edge.
    const gap = diameter / 2 + 11;
    const offset = (gap + halfWidth) * Math.sin(phase);
    const margin = halfWidth + 6;
    const room = (offset < 0 ? left : frame.width - left) - margin;
    const dx = Math.sign(offset) * Math.min(Math.abs(offset), Math.max(0, room));
    const end = Math.max(0, Math.abs(dx) - halfWidth + halfHeight);
    const dy = Math.sign(Math.cos(phase)) * Math.sqrt(Math.max(0, (gap + halfHeight) ** 2 - end ** 2));
    tip.style.transform = `translate(${dx}px,${dy}px)`;
    return pose;
  }

  function update(frame: Frame) {
    const distance = Math.abs(frame.progress - (finalStage-1));
    contact.hidden = distance >= .5;
    contact.inert = distance > .35;
    contact.style.opacity = String(1-smooth(.11,.5,distance));
    const reveal = smooth(finalStage - .21,finalStage - .01,frame.progress);
    ending.hidden = !reveal;
    if (ending.hidden) return;
    ending.style.opacity = String(reveal);
    ending.inert = reveal < .35;
  }
  return { update, orbit };
}
