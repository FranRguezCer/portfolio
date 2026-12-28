import { project, smooth, type Frame } from './view';

export function initWork(wake: () => void) {
  const map = document.querySelector<HTMLElement>('#work-map')!;
  const modal = document.querySelector<HTMLDialogElement>('#experience')!;
  const articles = [...modal.querySelectorAll('article')];
  const figure = modal.querySelector('figure')!;
  const tools = modal.querySelector('figcaption')!;
  const canvas = modal.querySelector('canvas')!;
  const pins = [...map.querySelectorAll<HTMLElement>('.landmark')].map(element => ({
    element, stage: Number(element.dataset.stage),
    lon: Number(element.dataset.lon), lat: Number(element.dataset.lat),
    mark: element.querySelector('g')!,
    line: element.querySelector('path')!,
    button: element.querySelector('button')!,
    thumb: element.querySelector('canvas')!,
  }));
  const laptop = document.querySelector<HTMLCanvasElement>('.notebook canvas')!;
  const iss = document.querySelector<HTMLCanvasElement>('#iss canvas')!;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const previews = [...pins.map(pin => pin.thumb), laptop, iss];
  const angles = previews.map(() => 0);
  const phases = previews.map(() => 0);
  let selected = 0;
  let started = false;
  let models: Awaited<ReturnType<typeof import('./models').createModels>> | undefined;
  let pending = 0;

  let last = 0;
  let dragging: HTMLCanvasElement | null = null;
  let resume = 0;
  let dirty = true;

  function redraw() {
    dirty = true;
    if (models && !pending && !document.hidden) pending = requestAnimationFrame(paint);
  }
  function paint(now: number) {
    pending = 0;
    if (document.hidden || !models || document.querySelector('dialog[open]:not(#experience)')) return;
    const elapsed = Math.min(now - last, 80);
    if (!dirty && elapsed < 1000 / 30) {
      pending = requestAnimationFrame(paint);
      return;
    }
    let active = false;
    for (let i=0; i<previews.length; i++) {
      if (modal.open && i !== selected) continue;
      const target = modal.open ? canvas : previews[i];
      if (!target.offsetWidth) continue;
      const station = target === iss;
      if (!reduced.matches && !station && !dragging && now > resume) {
        phases[i] += elapsed * .00017;
        // Keep the laptop screens facing the reader during the automatic turn.
        angles[i] += i < 3 ? elapsed * .00017 :
          .42 * (Math.sin(phases[i]) - Math.sin(phases[i] - elapsed * .00017));
      }
      if (!station) active = true;
      if (dirty || !station) {
        models.draw(i,target,angles[i],!modal.open && i < pins.length);
        (modal.open ? figure : target.parentElement!).classList.add('ready');
        if (modal.open) tools.hidden = false;
      }
    }
    dirty = false;
    last = now;
    if (active && !reduced.matches && !dragging) pending = requestAnimationFrame(paint);
  }
  document.addEventListener('visibilitychange',redraw);
  document.querySelectorAll('dialog').forEach(dialog => dialog.addEventListener('close',redraw));
  reduced.addEventListener('change',redraw);
  const observer = new ResizeObserver(redraw);
  for (const target of [...previews,canvas]) observer.observe(target);

  async function load() {
    started = true;
    try {
      const { createModels } = await import('./models');
      models = await createModels();
      redraw();
    } catch (error) {
      // Static vector icons and the complete stories remain available without WebGL.
      console.warn('Using landmark illustrations', error);
    }
  }

  pins.forEach(({ button, mark }, index) => {
    mark.addEventListener('click', () => {
      button.focus({ preventScroll: true });
      button.click();
    });
    function open() {
      selected = index;
      articles.forEach((article, i) => article.hidden = i !== index);
      modal.setAttribute('aria-labelledby', articles[index].id + '-title');
      figure.querySelector('use')!.setAttribute('href', button.querySelector('use')!.getAttribute('href')!);
      modal.showModal();
      modal.scrollTop = 0;
      redraw();
    }
    button.addEventListener('click', open);
    document.querySelector('[data-detail="' + articles[index].id + '"]')?.addEventListener('click', open);
  });
  modal.querySelectorAll('.dismiss, .back-map').forEach(button => {
    button.addEventListener('click', () => modal.close());
  });
  modal.addEventListener('close', wake);
  modal.addEventListener('click', event => {
    if (event.target !== modal) return;
    const rect = modal.getBoundingClientRect();
    if (event.clientX < rect.left || event.clientX > rect.right ||
        event.clientY < rect.top || event.clientY > rect.bottom) modal.close();
  });

  // One finger turns the model horizontally. Vertical swipes still scroll the story.
  function draggable(target: HTMLCanvasElement, index?: number) {
    let startX = 0, startAngle = 0, moved = false;
    target.addEventListener('pointerdown', event => {
      if (!event.isPrimary || event.button !== 0 || !models) return;
      dragging = target;
      moved = false;
      startX = event.clientX;
      startAngle = angles[index ?? selected];
      target.setPointerCapture(event.pointerId);
    });
    target.addEventListener('pointermove', event => {
      if (!target.hasPointerCapture(event.pointerId)) return;
      const dx = event.clientX - startX;
      if (!moved && Math.abs(dx) < 5) return;
      moved = true;
      angles[index ?? selected] = startAngle + dx / target.clientWidth * Math.PI * 2;
      redraw();
    });
    target.addEventListener('lostpointercapture', () => {
      dragging = null;
      resume = performance.now() + 1800;
      redraw();
    });
    target.addEventListener('click', event => {
      if (moved) { event.stopPropagation(); event.preventDefault(); }
    });
  }
  draggable(canvas);
  pins.forEach((pin,i) => draggable(pin.thumb,i));
  draggable(laptop,pins.length);
  function turn(direction: number, index = selected) {
    angles[index] += direction * Math.PI / 6;
    resume = performance.now() + 1800;
    redraw();
  }
  tools.querySelectorAll('button').forEach(button => {
    button.addEventListener('click', () => turn(Number(button.dataset.turn)));
  });
  function arrows(event: KeyboardEvent, index: number) {
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
    event.preventDefault();
    turn(event.key === 'ArrowLeft' ? -1 : 1,index);
  }
  modal.addEventListener('keydown', event => arrows(event,selected));
  pins.forEach(({button},i) => button.addEventListener('keydown',event => arrows(event,i)));
  laptop.addEventListener('keydown', event => arrows(event,pins.length));

  function update(frame: Frame) {
    const { width, height, progress } = frame;
    if (!started && progress > 2.85) void load();
    if (!pending) redraw();
    const stage = Math.round(progress);
    map.hidden = !pins.some(pin => pin.stage === stage);
    if (map.hidden) return;
    const reveal = stage === 4 ? smooth(3.5, 3.88, progress) * (1-smooth(4.06,4.42,progress))
      : 1 - smooth(.08, .36, Math.abs(progress - stage));
    map.classList.toggle('campus', stage > 4);
    map.inert = reveal < .25;
    map.style.opacity = String(reveal);

    const narrow = width / height <= 1.1;
    pins.forEach((pin, i) => {
      const { element, line, mark, thumb, button } = pin;
      element.hidden = pin.stage !== stage;
      if (element.hidden) return;
      const {x: px, y: py} = project(frame,pin);
      const anchor = thumb.parentElement!;
      const dx = button.offsetLeft + anchor.offsetWidth * ((narrow && stage === 4) || !i ? .43 : -.43);
      const dy = button.offsetTop - button.offsetHeight / 2 + anchor.offsetHeight * .56;
      const elbow = narrow && stage === 4 ? (i ? .91 : .462) * width : (px + dx) * .5;
      mark.setAttribute('transform', 'translate(' + px + ' ' + py + ')');
      const bendY = narrow && stage === 4 ? py + (i ? .07 : -.07) * height : dy;
      line.setAttribute('d', `M${px} ${py} L${elbow} ${bendY} V${dy} H${dx}`);
    });
  }
  return { update };
}
