export type Practice = 'studio' | 'galerie';

/** A camera position. Shots move between two of these at constant speed. */
export interface Camera {
  /** Sideways and vertical travel of the near plane, in screen widths/heights. */
  x?: number;
  y?: number;
  /** Magnification of the whole picture. */
  zoom?: number;
  /** Walk towards the subject: near things grow faster than far ones. */
  dolly?: number;
  /** Depth in focus, 0 far to 1 near. */
  focus?: number;
}

export interface Shot {
  practice: Practice;
  /** Milliseconds on screen. */
  duration: number;
  /** Point of the photo to centre, for landscape then portrait screens. */
  centre: [landscape: [number, number], portrait: [number, number]];
  from: Camera;
  to: Camera;
  /** Lens blur away from the focused depth, in percent of the screen height. */
  aperture?: number;
  /** Evens out photos that are brighter or darker than their neighbours. */
  exposure?: number;
}

/** The shot after `index`, staying with one practice when asked. */
export function nextShot(
  shots: readonly Pick<Shot, 'practice'>[],
  index: number,
  practice?: Practice,
) {
  for (let step = 1; step <= shots.length; step++) {
    const candidate = (index + step) % shots.length;
    if (!practice || shots[candidate].practice === practice) return candidate;
  }
  return index;
}
