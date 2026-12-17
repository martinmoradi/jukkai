import { nextShot, type Practice, type Shot } from '#/data/home-film-edit';

import {
  createFilmRenderer,
  type Picture,
  type View,
} from './home-film-renderer';

export interface FilmShot extends Shot {
  src: string;
  srcset: string;
  sizes: string;
  depth: string;
}

/**
 * Plays the homepage photographs as a film. The first photo is ordinary HTML
 * and stays in place without WebGL, with reduced motion or with data saving.
 */
export function initHomeFilm(hero: HTMLElement) {
  const canvas = hero.querySelector('canvas')!;
  const shots = JSON.parse(canvas.dataset.shots!) as FilmShot[];
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const connection = (navigator as { connection?: { saveData?: boolean } })
    .connection;
  if (connection?.saveData) return;

  let renderer: ReturnType<typeof createFilmRenderer>;
  let current = 0;
  let elapsed = 0;
  let lastTime = 0;
  let raf = 0;
  let inView = false;
  let practice: Practice | undefined;
  let cutRequested = false;
  let quality = 1;
  let frames = 0;
  let frameTime = 0;
  const pictures = new Map<number, Picture>();
  const loading = new Set<number>();
  const failed = new Set<number>();
  const pointer = { x: 0, y: 0 };
  const drift = { x: 0, y: 0 };

  const playing = () =>
    Boolean(renderer) &&
    inView &&
    !document.hidden &&
    !reduced.matches &&
    !document.documentElement.dataset.pageTransition;

  /** The cut to make next, plus one shot of each practice ready for a hover. */
  const upcoming = () => [
    nextShot(shots, current, practice),
    nextShot(shots, current, 'studio'),
    nextShot(shots, current, 'galerie'),
  ];

  async function bitmap(source: Partial<HTMLImageElement>) {
    const image = new Image();
    if (source.sizes) image.sizes = source.sizes;
    if (source.srcset) image.srcset = source.srcset;
    image.src = source.src!;
    await image.decode();
    return createImageBitmap(image);
  }

  async function load(index: number) {
    if (pictures.has(index) || loading.has(index) || failed.has(index)) return;
    loading.add(index);
    try {
      const { src, srcset, sizes, depth } = shots[index];
      const [photo, map] = await Promise.all([
        bitmap({ src, srcset, sizes }),
        bitmap({ src: depth }),
      ]);
      pictures.set(index, renderer!.upload(photo, map));
    } catch {
      failed.add(index);
    } finally {
      loading.delete(index);
    }
  }

  function prepare() {
    const wanted = upcoming();
    for (const [index, picture] of pictures) {
      if (index === current || wanted.includes(index)) continue;
      renderer!.release(picture);
      pictures.delete(index);
    }
    // In turn, so the shot needed first never competes for the network.
    void wanted.reduce(
      (queue, index) => queue.then(() => load(index)),
      Promise.resolve(),
    );
  }

  function cut() {
    let next = nextShot(shots, current, practice);
    for (let tries = 0; failed.has(next) && tries < shots.length; tries++)
      next = nextShot(shots, next, practice);
    // Until the next photo is decoded, the camera simply keeps moving.
    if (!pictures.has(next)) return void load(next);
    current = next;
    elapsed = 0;
    cutRequested = false;
    hero.dataset.practice = shots[current].practice;
    prepare();
  }

  function draw(time: number) {
    const shot = shots[current];
    const progress = elapsed / shot.duration;
    const move = (key: keyof Shot['from'], rest: number) => {
      const from = shot.from[key] ?? rest;
      return from + ((shot.to[key] ?? rest) - from) * progress;
    };
    drift.x += (pointer.x - drift.x) * 0.045;
    drift.y += (pointer.y - drift.y) * 0.045;
    // A held camera is never perfectly still.
    const sway = time / 1000;
    const portrait = canvas.clientHeight > canvas.clientWidth;
    const view: View = {
      centre: shot.centre[portrait ? 1 : 0],
      x: move('x', 0) + drift.x * 0.018 + Math.sin(sway * 1.3) * 0.002,
      y: move('y', 0) + drift.y * 0.018 + Math.sin(sway * 1.7 + 1) * 0.002,
      zoom: move('zoom', 1.05),
      dolly: move('dolly', 0),
      focus: Math.min(1, Math.max(0, move('focus', 0.5))),
      aperture: shot.aperture ?? 0,
      exposure: shot.exposure ?? 1,
    };
    renderer!.draw(pictures.get(current)!, view, quality);
  }

  /** Trade sharpness for smoothness on slow graphics, then settle for the photo. */
  function keepPace(frame: number) {
    frameTime += frame;
    if (++frames < 45) return;
    const average = frameTime / frames;
    frames = 0;
    frameTime = 0;
    if (average < 30) return;
    if (quality > 0.5) quality *= 0.7;
    else stop();
  }

  function stop() {
    renderer = undefined;
    delete hero.dataset.film;
  }

  function tick(time: number) {
    raf = 0;
    if (!playing()) return;
    // A stalled frame must not throw the camera forward.
    const frame = lastTime ? time - lastTime : 0;
    elapsed += Math.min(50, frame);
    lastTime = time;
    if (cutRequested || elapsed >= shots[current].duration) cut();
    draw(time);
    hero.dataset.film = 'playing';
    keepPace(frame);
    raf = requestAnimationFrame(tick);
  }

  function sync() {
    cancelAnimationFrame(raf);
    raf = 0;
    lastTime = 0;
    if (reduced.matches) delete hero.dataset.film;
    if (pictures.has(current) && playing()) raf = requestAnimationFrame(tick);
  }

  /** Pointing at one half of the title keeps the film with that practice. */
  function follow(next?: Practice) {
    if (practice === next) return;
    practice = next;
    cutRequested = Boolean(next) && shots[current].practice !== next;
  }
  const mouse = matchMedia('(hover: hover) and (pointer: fine)').matches;
  hero.querySelectorAll<HTMLElement>('[data-practice-link]').forEach((link) => {
    const target = link.dataset.practiceLink as Practice;
    link.addEventListener('focus', () => {
      if (link.matches(':focus-visible')) follow(target);
    });
    link.addEventListener('blur', () => follow());
    if (!mouse) return;
    link.addEventListener('pointerenter', () => follow(target));
    link.addEventListener('pointerleave', () => follow());
  });
  if (mouse)
    hero.addEventListener('pointermove', (event) => {
      pointer.x = event.clientX / innerWidth - 0.5;
      pointer.y = event.clientY / innerHeight - 0.5;
    });
  canvas.addEventListener('webglcontextlost', () => {
    // The photograph underneath takes over again.
    stop();
    sync();
  });

  let started = false;
  async function start() {
    if (started || reduced.matches) return;
    started = true;
    renderer = createFilmRenderer(canvas);
    if (!renderer) return;
    await load(current);
    if (!pictures.has(current)) return;
    prepare();
    sync();
  }
  document.addEventListener('visibilitychange', sync);
  document.addEventListener('jukkai:transition-start', sync);
  document.addEventListener('jukkai:transition-end', sync);
  window.addEventListener('pageshow', sync);
  reduced.addEventListener('change', () => void start().then(sync));
  new IntersectionObserver(([entry]) => {
    inView = entry.isIntersecting;
    sync();
  }).observe(hero);
  void start();
}
