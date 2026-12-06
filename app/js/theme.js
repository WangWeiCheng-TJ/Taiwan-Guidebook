// Colour theme: follow the device (auto), or always light or dark. Pure: main.js sets the attribute and storage.
// index.html applies the saved choice before the first paint with a copy of THEME_KEY.

/** The top bar's theme button cycles through these, in this order. */
export const THEMES = /** @type {const} */ (['auto', 'light', 'dark']);
export const THEME_KEY = 'tg.theme.v1';

/** @typedef {typeof THEMES[number]} Theme */

/**
 * The stored theme, or 'auto' for anything else (missing, damaged).
 * @param {unknown} stored
 * @returns {Theme}
 */
export function readTheme(stored) {
  return THEMES.includes(/** @type {any} */ (stored)) ? /** @type {Theme} */ (stored) : 'auto';
}

/**
 * The theme after this one: auto → light → dark → auto.
 * @param {Theme} theme
 * @returns {Theme}
 */
export function nextTheme(theme) {
  return THEMES[(THEMES.indexOf(theme) + 1) % THEMES.length];
}

/**
 * The value of <html data-theme>: "light" or "dark", or null (no attribute) for auto.
 * @param {Theme} theme
 * @returns {'light'|'dark'|null}
 */
export function themeAttr(theme) {
  return theme === 'auto' ? null : theme;
}
