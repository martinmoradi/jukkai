import { describe, expect, it, vi } from 'vitest';

import { crop, moveProjectPhoto } from './project-transition';

describe('opening a project', () => {
  it('keeps a landscape photo centred while its card opens into a portrait screen', () => {
    const card = new DOMRect(25, 300, 360, 280);
    const phone = new DOMRect(0, 0, 410, 844);
    const start = crop(card, 1.5, 1.075, 0.5);
    const end = crop(phone, 1.5, 1.06, 0.5);
    for (const [box, rect] of [
      [start, card],
      [end, phone],
    ] as const) {
      expect(box.width / box.height).toBeCloseTo(1.5);
      expect(box.x + box.width / 2).toBeCloseTo(rect.left + rect.width / 2);
      expect(box.y + box.height / 2).toBeCloseTo(rect.top + rect.height / 2);
      expect(box.width).toBeGreaterThan(rect.width);
      expect(box.height).toBeGreaterThan(rect.height);
    }
  });

  it('matches the hotel’s mobile object-position before the centre zoom', () => {
    const rect = new DOMRect(0, 0, 390, 844);
    const box = crop(rect, 1.5, 1.06, 0.28);
    expect(box.x).toBeCloseTo((390 - 1266) * 0.28 - 1266 * 0.03);
  });

  it('keeps the normal navigation for a photo that has not loaded yet', () => {
    const link = document.createElement('a');
    link.innerHTML = '<div data-preview data-hero-sizes="100vw"><img></div>';
    const track = vi.fn();
    expect(
      moveProjectPhoto(link, document.body, track, 'open'),
    ).toBeUndefined();
    expect(track).not.toHaveBeenCalled();
  });
});
