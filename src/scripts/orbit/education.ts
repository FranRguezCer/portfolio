import { anchieta, finalStage, project, smooth, station, uoc, type Frame } from './view';

export function initEducation(wake: () => void, go: (stage: number) => void) {
  const section = document.querySelector<HTMLElement>('#education')!;
  const chapters = [...section.querySelectorAll<HTMLElement>('.study')];
  const flight = section.querySelector<HTMLElement>('.flight')!;
  const origin = flight.querySelector<HTMLElement>('.origin')!;
  const destination = flight.querySelector<HTMLElement>('.destination')!;
  destination.addEventListener('click', () => go(flight.classList.contains('online') ? 8 : 6));
  const paths = flight.querySelectorAll('path');
  const signal = flight.querySelector<SVGCircleElement>('.signal')!;
  const training = document.querySelector<HTMLDialogElement>('#training')!;
  let visited = false;

  function showCourses() {
    if (document.querySelector('dialog[open]')) return;
    visited = true;
    training.showModal();
    training.scrollTop = 0;
  }
  section.querySelector('[data-detail="training"]')!.addEventListener('click',showCourses);
  training.addEventListener('close', wake);
  training.addEventListener('click', e => {
    if (e.target !== training) return;
    const rect = training.getBoundingClientRect();
    if (e.clientX < rect.left || e.clientX > rect.right || e.clientY < rect.top || e.clientY > rect.bottom) training.close();
  });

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
    if (progress < finalStage - .35) visited = false;
    section.hidden = progress <= 4.25;
    if (section.hidden) return;
    const fade = 1 - smooth(.15,.5,Math.abs(progress-stage));
    section.style.setProperty('--fade',String(fade));
    section.style.setProperty('--dim', String(.74 * smooth(8.65, 9, progress)));
    section.style.setProperty('--veil', String(smooth(4.25,4.84,progress)));
    chapters.forEach(chapter => {
      chapter.hidden = Number(chapter.dataset.step) !== stage;
      chapter.inert = fade < .25;
    });
    flight.hidden = (stage !== 5 && stage !== 7) || fade < .01;
    flight.inert = fade < .25;
    if (!flight.hidden) route(frame, stage === 7);
    // Let the return to La Palma finish. Dismissing the dialog keeps it closed
    // until the visitor leaves this stop and deliberately comes back.
    if (!visited && progress === finalStage) showCourses();
  };
}
