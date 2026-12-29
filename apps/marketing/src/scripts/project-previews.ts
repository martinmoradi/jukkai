import { createFilmRenderer, type Picture } from './home-film-renderer';
import { previewFrames } from './project-transition';

const shotDuration = 2600;

async function load(src: string) {
  const image = new Image();
  image.src = src;
  await image.decode();
  return image;
}

/** One camera for the whole wall. Only a deliberate hover loads the cutaway. */
export function initProjectPreviews() {
  const motion = matchMedia('(prefers-reduced-motion: no-preference)');
  const connection = (navigator as { connection?: { saveData?: boolean } })
    .connection;
  if (connection?.saveData) return;

  const canvas = document.createElement('canvas');
  canvas.setAttribute('aria-hidden', 'true');
  let renderer: ReturnType<typeof createFilmRenderer>;
  let active: HTMLElement | undefined;
  let timer: ReturnType<typeof setTimeout>;
  let raf = 0;
  let generation = 0;
  const pictures: Picture[] = [];

  function stop() {
    generation++;
    active = undefined;
    clearTimeout(timer);
    cancelAnimationFrame(raf);
    for (const picture of pictures) renderer?.release(picture);
    pictures.length = 0;
    previewFrames.delete(canvas);
    canvas.removeAttribute('data-playing');
  }

  async function play(frame: HTMLElement, ticket: number) {
    const cover = frame.querySelector('img')!;
    const { depth, preview, cutDepth } = frame.dataset;
    const [map] = await Promise.all([load(depth!), cover.decode()]);
    if (ticket !== generation) return;
    renderer ??= createFilmRenderer(canvas);
    if (!renderer) return;
    const camera = renderer;

    async function prepare(
      photo: HTMLImageElement,
      depthMap: HTMLImageElement,
    ) {
      const [image, mask] = await Promise.all([
        createImageBitmap(photo),
        createImageBitmap(depthMap),
      ]);
      if (ticket !== generation) {
        image.close();
        mask.close();
        return;
      }
      pictures.push(camera.upload(image, mask));
    }

    await prepare(cover, map);
    if (ticket !== generation) return;
    frame.append(canvas);
    let detail = false;
    let cut: HTMLImageElement | undefined;
    let elapsed = 0;
    let samples = 0;
    let frameTime = 0;
    let quality = Math.min(
      1,
      Math.sqrt(1000000 / (canvas.clientWidth * canvas.clientHeight)),
    );
    let last = performance.now();
    // Start exactly on the crop of the still. Cut to a second, receding shot.
    const draw = (time: number) => {
      if (ticket !== generation) return;
      // The first browser timestamp can predate our synchronous opening frame.
      const delta = Math.max(0, time - last);
      last = time;
      elapsed += Math.min(delta, 80);
      if (elapsed >= shotDuration && pictures.length === 2) {
        detail = !detail;
        elapsed = 0;
      }
      frameTime += delta;
      if (++samples === 20) {
        if (frameTime > 20 * 32 && quality > 0.55) quality *= 0.8;
        frameTime = samples = 0;
      }
      const progress = Math.min(1, elapsed / shotDuration);
      const t = detail ? 1 - progress : progress;
      const zoom = 1.01 + 0.075 * t;
      camera.draw(
        pictures[detail ? 1 : 0],
        {
          framing: { subject: [0.5, 0.5], position: [0.5, 0.5] },
          zoom,
          x: (detail ? -0.032 : 0.025) * t,
          y: -0.012 * t,
          dolly: 0.06 * t,
          focus: 0.45 + 0.2 * t,
          aperture: 0.32 * t,
          exposure: 1.02,
        },
        quality,
      );
      const shot = detail ? 'detail' : 'cover';
      previewFrames.set(canvas, { image: detail ? cut! : cover, zoom, shot });
      if (canvas.dataset.playing !== shot) canvas.dataset.playing = shot;
      raf = requestAnimationFrame(draw);
    };
    draw(last);

    const [image, secondMap] = await Promise.all([
      load(preview!),
      load(cutDepth!),
    ]);
    if (ticket === generation) {
      cut = image;
      await prepare(image, secondMap);
    }
  }

  function start(frame: HTMLElement) {
    if (
      !motion.matches ||
      document.hidden ||
      frame === active ||
      document.documentElement.dataset.pageTransition
    )
      return;
    stop();
    active = frame;
    const ticket = generation;
    timer = setTimeout(() => {
      void play(frame, ticket).catch(() => {
        if (ticket === generation) stop();
      });
    }, 140);
  }

  document.querySelectorAll<HTMLElement>('[data-preview]').forEach((frame) => {
    const link = frame.closest('a')!;
    link.addEventListener('pointerenter', (event) => {
      if (event.pointerType !== 'touch') start(frame);
    });
    link.addEventListener('focus', () => {
      if (link.matches(':focus-visible')) start(frame);
    });
    const leave = () => {
      if (frame === active) stop();
    };
    link.addEventListener('pointerleave', leave);
    link.addEventListener('blur', leave);
  });
  canvas.addEventListener('webglcontextlost', () => {
    stop();
    renderer = undefined;
  });
  motion.addEventListener('change', stop);
  document.addEventListener('visibilitychange', stop);
  document.addEventListener('jukkai:transition-start', stop);
  window.addEventListener('pagehide', stop);
}
