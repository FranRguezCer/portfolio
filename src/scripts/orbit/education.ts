import { anchieta, project, smooth, station, uoc, type Frame } from './view';

export function initEducation(go: (stage: number) => void) {
  const section = document.querySelector<HTMLElement>('#education')!;
  const chapters = [...section.querySelectorAll<HTMLElement>('.study')];
  const flight = section.querySelector<HTMLElement>('.flight')!;
  const origin = flight.querySelector<HTMLElement>('.origin')!;
  const destination = flight.querySelector<HTMLElement>('.destination')!;
  destination.addEventListener('click', () => go(flight.classList.contains('online') ? 8 : 6));
  const paths = flight.querySelectorAll('path');
  const signal = flight.querySelector<SVGCircleElement>('.signal')!;
  const lab = section.querySelector<HTMLElement>('#lab')!;
  const training = lab.querySelector<HTMLElement>('#training')!;
  const ideas = [...training.querySelectorAll<HTMLElement>('.idea')];
  let pinned: HTMLElement | null = null;

  function expand(active: HTMLElement | null) {
    for (const idea of ideas) {
      idea.querySelector('button')!.setAttribute('aria-expanded', String(idea === active));
      idea.querySelector('p')!.hidden = idea !== active;
    }
  }
  function collapse() {
    pinned = null;
    expand(null);
  }
  for (const idea of ideas) {
    idea.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') expand(idea); });
    idea.addEventListener('pointerleave', e => { if (e.pointerType === 'mouse') expand(pinned); });
    idea.querySelector('button')!.addEventListener('click', () => {
      pinned = pinned === idea ? null : idea;
      expand(pinned);
    });
  }
  document.addEventListener('pointerdown', e => {
    if (pinned && !training.contains(e.target as Node)) collapse();
  });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && !lab.hidden) collapse(); });

  function route(frame: Frame, online: boolean) {
    const a = project(frame, station);
    const b = project(frame, online ? uoc : anchieta);
    const height = frame.height * (frame.width > frame.height ? .16 : .09);
    const cx = (a.x + b.x)/2;
    const cy = (a.y + b.y)/2 - height * (online ? 1.1 : 1.6);
    const path = `M${a.x} ${a.y} Q${cx} ${cy} ${b.x} ${b.y}`;
    paths.forEach(p => p.setAttribute('d',path));
    signal.style.offsetPath = `path("${path}")`;
    origin.style.left = a.x+'px';
    origin.style.top = a.y+'px';
    destination.style.left = b.x+'px';
    destination.style.top = b.y+'px';
    const name = online ? 'Barcelona' : 'Tenerife';
    if (destination.textContent !== name) destination.textContent = name;
    flight.classList.toggle('online', online);
  }

  return function update(frame: Frame) {
    const { progress } = frame;
    const stage = Math.round(progress);
    const showLab = progress > 8.5 && progress < 10.5;
    const courses = 1 - smooth(.08,.47,Math.abs(progress - 9));
    if (!training.inert && courses < .25) collapse();
    training.inert = courses < .25;
    training.hidden = courses === 0;
    lab.hidden = !showLab;
    if (showLab) {
      const alpha = smooth(8.5,8.94,progress) * (1-smooth(10.08,10.5,progress));
      lab.inert = alpha < .25;
      lab.style.setProperty('--lab', String(alpha));
      lab.style.setProperty('--courses', String(courses));
      lab.style.setProperty('--slide', String(smooth(9.06,10,progress)));
    }
    section.hidden = progress <= 4.25 || progress >= 10.75;
    if (section.hidden) return;
    const fade = 1 - smooth(.15,.5,Math.abs(progress-stage));
    section.style.setProperty('--fade',String(fade));
    section.style.setProperty('--dim', String(.77 * smooth(8.52, 9, progress)));
    section.style.setProperty('--veil', String(smooth(4.25,4.84,progress) * (1-smooth(10.07,10.75,progress))));
    chapters.forEach(chapter => {
      chapter.hidden = Number(chapter.dataset.step) !== stage;
      chapter.inert = fade < .25;
    });
    flight.hidden = (stage !== 5 && stage !== 7) || fade < .01;
    flight.inert = fade < .25;
    if (!flight.hidden) route(frame, stage === 7);
  };
}
