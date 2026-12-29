import { getImage } from 'astro:assets';

import type { Realisation } from './realisations';

// The card, the next-project link and the opening select from the same files.
export const coverWidths = [480, 760, 1080, 1440, 1920, 2400];

export function coverSizes({ cover: { src } }: Realisation) {
  return src.height > src.width
    ? '(max-width: 760px) 100vw, (max-aspect-ratio: 1/1) 100vw, 55vw'
    : `max(100vw, ${Math.ceil((100 * src.width) / src.height)}svh)`;
}

export function previewDetail(project: Realisation) {
  const src = project.spreads[0].photos[0].src;
  return getImage({ src, width: Math.min(src.width, 1280), quality: 84 });
}
