import { describe, expect, it } from 'vitest';
import { isTurnedOnRelease } from '../src/Flip/TurnOnRelease';

// Corner x is in the coordinates of the page being turned: the spine is at 0,
// the corner starts at pageWidth and a turned page ends at -pageWidth.
const W = 300;

describe('two-page mode keeps the halfway rule', () => {
    const turned = (x: number) => isTurnedOnRelease(x, W, false, true, 1 / 3);

    it('falls back before the spine', () => {
        expect(turned(1)).toBe(false);
        expect(turned(W / 3)).toBe(false);
    });

    it('turns at or past the spine', () => {
        expect(turned(0)).toBe(true);
        expect(turned(-1)).toBe(true);
    });
});

describe('one-page mode, current page turned over (forward)', () => {
    // Only the page from 0 to W is in view; the corner moves from W towards 0.
    const turned = (x: number) => isTurnedOnRelease(x, W, true, true, 1 / 3);

    it('falls back when dragged less than a third of the page', () => {
        expect(turned(W - 10)).toBe(false);
        expect(turned(W - W / 3 + 1)).toBe(false);
    });

    it('turns when dragged a third of the page or more', () => {
        expect(turned(W - W / 3)).toBe(true);
        expect(turned(W / 2)).toBe(true);
        expect(turned(1)).toBe(true);
    });
});

describe('one-page mode, new page laid over the current one (back)', () => {
    // Only the page from 0 to -W is in view; the corner comes in from 0.
    const turned = (x: number) => isTurnedOnRelease(x, W, true, false, 1 / 3);

    it('falls back when dragged less than a third of the page', () => {
        expect(turned(-10)).toBe(false);
        expect(turned(-W / 3 + 1)).toBe(false);
    });

    it('turns when dragged a third of the page or more', () => {
        expect(turned(-W / 3)).toBe(true);
        expect(turned(-W + 1)).toBe(true);
    });
});

describe('the one-page threshold is a setting', () => {
    it('turns only past the given part of the page', () => {
        expect(isTurnedOnRelease(W / 2 + 1, W, true, true, 0.5)).toBe(false);
        expect(isTurnedOnRelease(W / 2, W, true, true, 0.5)).toBe(true);
        expect(isTurnedOnRelease(-W / 2 + 1, W, true, false, 0.5)).toBe(false);
        expect(isTurnedOnRelease(-W / 2, W, true, false, 0.5)).toBe(true);
    });
});
