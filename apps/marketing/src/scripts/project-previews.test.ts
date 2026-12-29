import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { createFilmRenderer } from './home-film-renderer';
import { initProjectPreviews } from './project-previews';
import { previewFrames } from './project-transition';

vi.mock('./home-film-renderer', () => ({ createFilmRenderer: vi.fn() }));

const release = vi.fn();
const decode = vi.fn(async () => {});
const draw = vi.fn();

beforeEach(() => {
  vi.useFakeTimers();
  vi.stubGlobal('matchMedia', () => ({
    matches: true,
    addEventListener: vi.fn(),
  }));
  vi.stubGlobal('createImageBitmap', async () => ({ close: vi.fn() }));
  HTMLImageElement.prototype.decode = decode;
  vi.mocked(createFilmRenderer).mockReturnValue({
    draw,
    release,
    upload: vi.fn().mockReturnValue({}),
  });
  document.body.innerHTML = ['first', 'second']
    .map(
      (id) => `
    <a id="${id}" href="/projets/${id}/">
      <div data-preview="detail.webp" data-depth="map.webp" data-cut-depth="other.webp">
        <img src="room.webp" alt="La pièce" />
      </div>
    </a>`,
    )
    .join('');
});

afterEach(() => {
  window.dispatchEvent(new Event('pagehide'));
  Reflect.deleteProperty(HTMLImageElement.prototype, 'decode');
  vi.useRealTimers();
  vi.unstubAllGlobals();
  vi.clearAllMocks();
});

function hover(id: string, pointerType = 'mouse') {
  document
    .getElementById(id)!
    .dispatchEvent(new PointerEvent('pointerenter', { pointerType }));
}

describe('project previews', () => {
  it('ignores touch and a rapid pass across a photograph', async () => {
    initProjectPreviews();
    hover('first', 'touch');
    await vi.advanceTimersByTimeAsync(500);
    hover('second');
    document
      .getElementById('second')!
      .dispatchEvent(new PointerEvent('pointerleave'));
    await vi.advanceTimersByTimeAsync(500);
    expect(decode).not.toHaveBeenCalled();
    expect(createFilmRenderer).not.toHaveBeenCalled();
  });

  it('cuts from the room to its detail and reuses one surface across visits', async () => {
    initProjectPreviews();
    hover('first');
    await vi.advanceTimersByTimeAsync(500);
    const canvas = document.querySelector<HTMLCanvasElement>('#first canvas')!;
    expect(canvas).toHaveAttribute('data-playing', 'cover');
    expect(previewFrames.get(canvas)?.image).toBe(
      document.querySelector('#first img'),
    );
    await vi.advanceTimersByTimeAsync(2600);
    expect(canvas).toHaveAttribute('data-playing', 'detail');
    expect(previewFrames.get(canvas)?.image.src).toMatch(/detail\.webp$/);
    expect(previewFrames.get(canvas)?.zoom).toBe(draw.mock.lastCall![1].zoom);
    hover('second');
    expect(previewFrames.has(canvas)).toBe(false);
    await vi.advanceTimersByTimeAsync(500);
    expect(document.querySelector('#second canvas')).toBe(canvas);
    expect(release).toHaveBeenCalledTimes(2);
    document.dispatchEvent(new Event('jukkai:transition-start'));
    expect(canvas).not.toHaveAttribute('data-playing');
    expect(previewFrames.has(canvas)).toBe(false);
    draw.mockClear();
    await vi.advanceTimersByTimeAsync(500);
    expect(draw).not.toHaveBeenCalled();
  });

  it('leaves the photograph in place when motion is reduced', async () => {
    vi.stubGlobal('matchMedia', () => ({
      matches: false,
      addEventListener: vi.fn(),
    }));
    initProjectPreviews();
    hover('first');
    await vi.advanceTimersByTimeAsync(500);
    expect(document.querySelector('#first img')).toBeInTheDocument();
    expect(createFilmRenderer).not.toHaveBeenCalled();
  });
});
