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
  /** Milliseconds on screen. */
  duration: number;
  /** Place a point in the photo at a point in the frame, measured from top left. */
  framing: {
    subject: [number, number];
    position: [number, number];
  };
  from: Camera;
  to: Camera;
  /** Lens blur away from the focused depth, in percent of the screen height. */
  aperture?: number;
  /** Evens out photos that are brighter or darker than their neighbours. */
  exposure?: number;
}
