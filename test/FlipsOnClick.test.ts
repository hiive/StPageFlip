import { describe, expect, it, vi } from 'vitest';
import { PageFlip } from '../src/PageFlip';

/** A PageFlip with a stand-in for what turns its pages. */
function pageFlip(flipsOnClick?: () => boolean) {
    const app = new PageFlip(null as unknown as HTMLElement, {
        width: 300,
        height: 400,
        ...(flipsOnClick ? { flipsOnClick } : {}),
    });
    const flipController = { flip: vi.fn(), fold: vi.fn(), stopMove: vi.fn(), cancelMove: vi.fn() };
    (app as unknown as { flipController: typeof flipController }).flipController = flipController;
    return { app, flipController };
}

describe('a click on the book', () => {
    it('turns the page by default', () => {
        const { app, flipController } = pageFlip();
        app.startUserTouch({ x: 10, y: 10 });
        app.userStop({ x: 10, y: 10 });
        expect(flipController.flip).toHaveBeenCalledOnce();
    });

    it('turns nothing while flipsOnClick says no, and turns again once it says yes', () => {
        let flips = false;
        const { app, flipController } = pageFlip(() => flips);
        app.startUserTouch({ x: 10, y: 10 });
        app.userStop({ x: 10, y: 10 });
        expect(flipController.flip).not.toHaveBeenCalled();
        expect(flipController.stopMove).not.toHaveBeenCalled();

        flips = true;
        app.startUserTouch({ x: 10, y: 10 });
        app.userStop({ x: 10, y: 10 });
        expect(flipController.flip).toHaveBeenCalledOnce();
    });

    it('still lets a dragged page fall where it is let go', () => {
        const { app, flipController } = pageFlip(() => false);
        app.startUserTouch({ x: 10, y: 10 });
        app.userMove({ x: 100, y: 10 }, true);
        app.userStop({ x: 100, y: 10 });
        expect(flipController.fold).toHaveBeenCalled();
        expect(flipController.stopMove).toHaveBeenCalledOnce();
        expect(flipController.flip).not.toHaveBeenCalled();
    });
});

describe('a page that is dragged', () => {
    it('is turned the way that the place it was taken hold of says, wherever the finger is by then', () => {
        const { app, flipController } = pageFlip();
        app.startUserTouch({ x: 10, y: 20 });
        app.userMove({ x: 200, y: 20 }, true);
        expect(flipController.fold).toHaveBeenCalledWith({ x: 200, y: 20 }, { x: 10, y: 20 });
    });
});

describe('a page that is let go of without turning it', () => {
    it('falls back, and the touch turns nothing when it ends', () => {
        const { app, flipController } = pageFlip();
        app.startUserTouch({ x: 10, y: 20 });
        app.userMove({ x: 200, y: 20 }, true);
        app.userCancel();
        expect(flipController.cancelMove).toHaveBeenCalledOnce();
        app.userMove({ x: 250, y: 20 }, true);
        app.userStop({ x: 250, y: 20 });
        expect(flipController.fold).toHaveBeenCalledOnce();
        expect(flipController.stopMove).not.toHaveBeenCalled();
        expect(flipController.flip).not.toHaveBeenCalled();
    });

    it('is not moved at all if it had not been', () => {
        const { app, flipController } = pageFlip();
        app.startUserTouch({ x: 10, y: 20 });
        app.userCancel();
        app.userStop({ x: 10, y: 20 });
        expect(flipController.cancelMove).not.toHaveBeenCalled();
        expect(flipController.flip).not.toHaveBeenCalled();
    });
});
