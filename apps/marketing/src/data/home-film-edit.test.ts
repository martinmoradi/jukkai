import { describe, expect, it } from 'vitest';

import { nextShot } from './home-film-edit';

const shots = [
  { practice: 'studio' },
  { practice: 'studio' },
  { practice: 'galerie' },
] as const;

describe('nextShot', () => {
  it('plays every shot in order and loops', () => {
    expect([0, 1, 2].map((index) => nextShot(shots, index))).toEqual([1, 2, 0]);
  });

  it('stays with the practice the visitor points at', () => {
    expect(nextShot(shots, 0, 'galerie')).toBe(2);
    expect(nextShot(shots, 1, 'studio')).toBe(0);
  });

  it('holds the only shot of a practice', () => {
    expect(nextShot(shots, 2, 'galerie')).toBe(2);
  });
});
