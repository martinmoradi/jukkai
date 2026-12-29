import styles from '#/styles/project-opening.module.css';

export type ProjectArrival = {
  shot: 'cover' | 'detail';
  poster?: string;
  cutaway?: string;
};

// Set by the wall's single camera. Never start WebGL just to open a project.
export const previewFrames = new WeakMap<
  HTMLCanvasElement,
  { image: HTMLImageElement; zoom: number; shot: ProjectArrival['shot'] }
>();

/** Uniform scale plus a moving crop. Interpolating width and height independently
 * would stretch the architecture as a landscape tile becomes a portrait. */
export function crop(
  rect: DOMRect,
  aspect: number,
  zoom: number,
  focus: number,
) {
  const width = Math.max(rect.width, rect.height * aspect);
  const height = width / aspect;
  return {
    x: rect.left + (rect.width - width) * focus - (width * (zoom - 1)) / 2,
    y: rect.top + (rect.height - height * zoom) / 2,
    width: width * zoom,
    height: height * zoom,
  };
}

export function moveProjectPhoto(
  link: HTMLAnchorElement,
  curtain: HTMLElement,
  track: (animation: Animation) => Promise<unknown>,
  direction: 'open' | 'return',
) {
  const carousel = link.closest('[data-projects]');
  const source = carousel
    ? carousel.querySelector<HTMLElement>('[data-slide][data-active]')
    : link.matches('[data-next-project]')
      ? link
      : link.querySelector<HTMLElement>('[data-preview]');
  const cover = source?.querySelector('img');
  if (!source || !cover?.naturalWidth || !source.dataset.heroSizes) return;
  const mask = carousel?.querySelector('[data-slide-window]') ?? source;
  const from = mask.getBoundingClientRect();
  if (
    !from.width ||
    !from.height ||
    from.top >= innerHeight ||
    from.bottom <= 0
  )
    return;

  const returning = direction === 'return';
  const canvas =
    !returning &&
    source.querySelector<HTMLCanvasElement>('canvas[data-playing]');
  const preview = canvas ? previewFrames.get(canvas) : undefined;
  const cutaway = source.hasAttribute('data-cutaway');
  const shot: ProjectArrival['shot'] = cutaway
    ? 'detail'
    : (preview?.shot ?? 'cover');
  const image = preview?.image ?? cover;
  const aspect = image.naturalWidth / image.naturalHeight;
  const still = getComputedStyle(cover);
  const start = crop(
    source.getBoundingClientRect(),
    aspect,
    preview?.zoom ?? (parseFloat(still.scale) || 1),
    preview ? 0.5 : parseFloat(still.objectPosition) / 100,
  );
  const radius = getComputedStyle(mask).borderTopLeftRadius;

  const stage = document.createElement('div');
  stage.className = styles.screen;
  stage.dataset.projectStage = '';
  const shade = document.createElement('div');
  shade.className = styles.shade;
  const frame = document.createElement('div');
  frame.className = styles.frame;
  frame.dataset.panning = '';
  frame.dataset.portrait = source.dataset.portrait;
  frame.style.setProperty(
    '--subject',
    source.style.getPropertyValue('--subject'),
  );
  const picture = document.createElement('div');
  const photo = new Image();
  photo.src = image.currentSrc || image.src;
  picture.append(photo);
  frame.append(picture);
  stage.append(shade, frame);
  curtain.append(stage);

  const to = frame.getBoundingClientRect();
  const landing = getComputedStyle(photo);
  const focus =
    shot === 'detail' ? 0.5 : parseFloat(landing.objectPosition) / 100;
  const end = crop(
    to,
    aspect,
    returning ? 1 : parseFloat(landing.getPropertyValue('--arrival-zoom')),
    focus,
  );
  picture.style.width = end.width + 'px';
  picture.style.height = end.height + 'px';

  // Keep the mask, photograph and fades on one clock in both directions.
  const timing = {
    duration: returning ? 620 : 860,
    direction: returning ? 'reverse' : 'normal',
    fill: 'both',
  } as const;
  const travel = { ...timing, easing: 'cubic-bezier(0.56, 0.05, 0.18, 1)' };
  const fade = (element: HTMLElement, from: number, until: number) =>
    track(
      element.animate(
        [
          { opacity: from, easing: 'ease-in-out' },
          { opacity: 1 - from, offset: until },
          { opacity: 1 - from },
        ],
        timing,
      ),
    );

  // Carry the actual last depth frame over its uncropped photograph. The lens
  // can widen beyond the canvas edges without ever magnifying a screenshot.
  if (preview && canvas) {
    const scale = end.width / start.width;
    picture.style.setProperty('--width', from.width * scale + 'px');
    picture.style.setProperty('--height', from.height * scale + 'px');
    picture.append(canvas);
    void fade(canvas, 1, 0.35);
  }
  // Start the full-size download during the move, keeping the decoded card
  // underneath until the browser has a sharper image to paint.
  const large = new Image();
  large.fetchPriority = 'high';
  large.sizes = source.dataset.heroSizes;
  large.srcset = source.dataset.heroSrcset ?? cover.srcset;
  if (shot === 'cover') picture.append(large);
  if (returning && cutaway) {
    // The visit has settled on the room. Uncover the carousel's own photograph
    // while the frame is still full-size, before it docks in the collage.
    frame.append(large);
    void track(
      large.animate([{ opacity: 1 }, { opacity: 0 }], {
        duration: 230,
        fill: 'both',
      }),
    );
  }

  const transform = (box: typeof start) =>
    `translate(${box.x - to.left}px, ${box.y - to.top}px) scale(${box.width / end.width})`;
  const inset = [
    from.top - to.top,
    to.right - from.right,
    to.bottom - from.bottom,
    from.left - to.left,
  ]
    .map((value) => value + 'px')
    .join(' ');
  const finished = Promise.all([
    // Lift the actual tile out of the grid. A second copy would peek out when
    // a portrait travels from the left column to the right of the opening.
    source === link || carousel ? fade(frame, 0, 0.22) : fade(source, 1, 0.12),
    fade(shade, 0, 0.72),
    track(
      picture.animate(
        [{ transform: transform(start) }, { transform: transform(end) }],
        travel,
      ),
    ),
    track(
      frame.animate(
        [
          { clipPath: `inset(${inset} round ${radius})` },
          { clipPath: 'inset(0px round 0px)' },
        ],
        travel,
      ),
    ),
  ]);
  // On a slow connection keep the smaller, cached photo behind the hero.
  return finished.then(() => ({
    shot,
    poster: large.naturalWidth || cutaway ? undefined : cover.currentSrc,
    cutaway: cutaway ? cover.currentSrc : undefined,
  }));
}
