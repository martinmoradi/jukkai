import type { Shot } from '#/data/home-film-edit';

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
  const ring = hero.querySelector<SVGElement>('[data-film-ring]')!;
  const shots = JSON.parse(canvas.dataset.shots!) as FilmShot[];
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const connection = (navigator as { connection?: { saveData?: boolean } })
    .connection;
  if (connection?.saveData) return;

  let renderer: ReturnType<typeof createFilmRenderer>;
  const length = shots.reduce((total, shot) => total + shot.duration, 0);
  let current = 0;
  let played = 0;
  let elapsed = 0;
  let lastTime = 0;
  let raf = 0;
  let inView = false;
  let quality = 1;
  let frames = 0;
  let frameTime = 0;
  const pictures = new Map<number, Picture>();
  const loading = new Set<number>();
  const failed = new Set<number>();

  const playing = () =>
    Boolean(renderer) &&
    inView &&
    !document.hidden &&
    !reduced.matches &&
    !document.documentElement.dataset.pageTransition;

  /** The following shot, passing over photos that failed to load. */
  function following() {
    let next = current;
    do next = (next + 1) % shots.length;
    while (failed.has(next) && next !== current);
    return next;
  }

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

  function cut() {
    const next = following();
    // Until the next photo is decoded, the camera simply keeps moving.
    if (!pictures.has(next)) return void load(next);
    if (next !== current) {
      renderer!.release(pictures.get(current)!);
      pictures.delete(current);
    }
    current = next;
    elapsed = 0;
    void load(following());
  }

  function draw(time: number) {
    const shot = shots[current];
    const progress = elapsed / shot.duration;
    const move = (key: keyof Shot['from'], rest: number) => {
      const from = shot.from[key] ?? rest;
      return from + ((shot.to[key] ?? rest) - from) * progress;
    };
    // A held camera is never perfectly still.
    const sway = time / 1000;
    const portrait = canvas.clientHeight > canvas.clientWidth;
    const view: View = {
      centre: shot.centre[portrait ? 1 : 0],
      x: move('x', 0) + Math.sin(sway * 1.3) * 0.002,
      y: move('y', 0) + Math.sin(sway * 1.7 + 1) * 0.002,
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
    ring.style.removeProperty('stroke-dashoffset');
  }

  /** The ring draws itself over one showing, then unwinds over the next. */
  function trace(frame: number) {
    played = (played + Math.min(50, frame)) % (length * 2);
    ring.style.strokeDashoffset = String(1 - played / length);
  }

  function tick(time: number) {
    raf = 0;
    if (!playing()) return;
    // A stalled frame must not throw the camera forward.
    const frame = lastTime ? time - lastTime : 0;
    elapsed += Math.min(50, frame);
    lastTime = time;
    if (elapsed >= shots[current].duration) cut();
    draw(time);
    trace(frame);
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
    void load(following());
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
