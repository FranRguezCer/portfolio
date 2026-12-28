import { smooth, type Frame } from './view';

export function initWork(wake: () => void) {
  const map = document.querySelector<HTMLElement>('#work-map')!;
  const modal = document.querySelector<HTMLDialogElement>('#experience')!;
  const articles = [...modal.querySelectorAll('article')];
  const figure = modal.querySelector('figure')!;
  const tools = modal.querySelector('figcaption')!;
  const canvas = modal.querySelector('canvas')!;
  const pins = [...map.querySelectorAll<HTMLElement>('.landmark')].map(element => ({
    lon: Number(element.dataset.lon), lat: Number(element.dataset.lat),
    mark: element.querySelector('g')!,
    line: element.querySelector('path')!,
    button: element.querySelector('button')!,
    thumb: element.querySelector('canvas')!,
  }));
  let selected = 0;
  let angle = 0;
  let started = false;
  let models: ReturnType<typeof import('./models').createModels> | undefined;
  let pending = 0;

  function redraw() {
    if (!models || !modal.open || pending) return;
    pending = requestAnimationFrame(() => {
      pending = 0;
      if (!modal.open) return;
      models!.draw(selected, canvas, angle);
      tools.hidden = false;
      figure.classList.add('ready');
    });
  }

  async function load() {
    started = true;
    try {
      const { createModels } = await import('./models');
      models = createModels();
      pins.forEach(({ thumb }, i) => {
        models!.draw(i, thumb, 0, true);
        thumb.parentElement!.classList.add('ready');
      });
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
    button.addEventListener('click', () => {
      selected = index;
      angle = 0;
      articles.forEach((article, i) => article.hidden = i !== index);
      modal.setAttribute('aria-labelledby', articles[index].id + '-title');
      figure.querySelector('use')!.setAttribute('href', index ? '#palace' : '#dome');
      modal.showModal();
      modal.scrollTop = 0;
      redraw();
    });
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
  let startX = 0, startAngle = 0;
  canvas.addEventListener('pointerdown', event => {
    if (!event.isPrimary || event.button !== 0 || !models) return;
    startX = event.clientX;
    startAngle = angle;
    canvas.setPointerCapture(event.pointerId);
  });
  canvas.addEventListener('pointermove', event => {
    if (!canvas.hasPointerCapture(event.pointerId)) return;
    angle = startAngle + (event.clientX - startX) / canvas.clientWidth * Math.PI * 2;
    redraw();
  });
  function turn(direction: number) {
    angle += direction * Math.PI / 6;
    redraw();
  }
  tools.querySelectorAll('button').forEach(button => {
    button.addEventListener('click', () => turn(Number(button.dataset.turn)));
  });
  modal.addEventListener('keydown', event => {
    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      event.preventDefault();
      turn(event.key === 'ArrowLeft' ? -1 : 1);
    }
  });
  new ResizeObserver(redraw).observe(canvas);

  function update(frame: Frame) {
    const { width, height, progress, x, y, span, lon, lat } = frame;
    if (!started && progress > 2.85) void load();
    map.hidden = progress <= 3.48;
    if (map.hidden) return;
    const reveal = smooth(3.48, 3.88, progress);
    map.inert = reveal < .25;
    map.style.opacity = String(reveal);

    // Local tangent plane at the centre of the island, shared with the static map.
    const sy = height * Math.PI / (180 * span);
    const sx = sy * Math.cos(lat * Math.PI / 180);
    const narrow = width / height <= 1.1;
    pins.forEach(({ lon: lng, lat: latitude, line, mark, thumb, button }, i) => {
      const px = x * width + (lng - lon) * sx;
      const py = y * height - (latitude - lat) * sy;
      const anchor = thumb.parentElement!;
      const dx = button.offsetLeft + anchor.offsetWidth * (narrow || !i ? .43 : -.43);
      const dy = button.offsetTop - button.offsetHeight / 2 + anchor.offsetHeight * .56;
      const elbow = narrow ? (i ? .91 : .52) * width : (px + dx) * .5;
      mark.setAttribute('transform', 'translate(' + px + ' ' + py + ')');
      const bendY = narrow ? py + (i ? .07 : -.07) * height : dy;
      line.setAttribute('d', `M${px} ${py} L${elbow} ${bendY} V${dy} H${dx}`);
    });
  }
  return { update, open: () => modal.open };
}
