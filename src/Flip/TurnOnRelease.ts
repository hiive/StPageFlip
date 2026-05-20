/**
 * Whether a page that the user lets go of turns over, or falls back.
 *
 * The corner is given in the coordinates of the page being turned: the spine
 * is at 0, the corner starts at pageWidth and a turned page ends at -pageWidth.
 *
 * In two-page mode the whole way, from one side of the book to the other, is
 * in view, and the page turns once the corner has reached the spine.
 *
 * In one-page mode only one page is in view, so the way is one page wide. If
 * the current page is turned over, the corner goes from pageWidth to the
 * spine. If the new page is laid over the current one, it goes from the spine
 * to -pageWidth. The page turns once the corner has gone the given part of it.
 *
 * @param cornerX - Position of the dragged corner
 * @param pageWidth - Width of one page
 * @param portrait - True in one-page mode
 * @param currentPageTurned - True if the current page is the one turned over
 * @param portraitTurnThreshold - Part of the page to go in one-page mode (0 to 1)
 */
export function isTurnedOnRelease(
    cornerX: number,
    pageWidth: number,
    portrait: boolean,
    currentPageTurned: boolean,
    portraitTurnThreshold: number
): boolean {
    if (!portrait) return cornerX <= 0;

    const start = currentPageTurned ? pageWidth : 0;

    return start - cornerX >= portraitTurnThreshold * pageWidth;
}
