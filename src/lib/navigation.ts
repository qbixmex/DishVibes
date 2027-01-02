/**
 * Performs a full browser navigation to the given URL.
 *
 * Uses `window.location.replace`, so the current entry is replaced in the
 * history and the browser back button skips the previous page. Only call it in
 * client components and client-only code paths; it does nothing useful during
 * server rendering and returns nothing.
 *
 * @param url - Absolute or relative URL to navigate to.
 * @returns This helper only changes the browser location.
 *
 * @example
 * hardRedirect('/auth/login');
 */
export const hardRedirect = (url: string): void => {
  window.location.replace(url);
};
