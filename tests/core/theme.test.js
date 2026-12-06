// Colour theme switch: theme.js, its copy of the key in index.html, and the forced-scheme tokens in app.css.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { THEMES, THEME_KEY, readTheme, nextTheme, themeAttr } from '../../app/js/theme.js';
import { tr, LANGS } from '../../app/js/lang.js';

const app = new URL('../../app/', import.meta.url);
const html = readFileSync(new URL('index.html', app), 'utf8');
const css = readFileSync(new URL('app.css', app), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');

test('theme: auto → light → dark → auto; anything unknown is auto; auto sets no attribute', () => {
  assert.deepEqual(THEMES, ['auto', 'light', 'dark']);
  assert.equal(nextTheme('auto'), 'light');
  assert.equal(nextTheme('light'), 'dark');
  assert.equal(nextTheme('dark'), 'auto');
  for (const bad of [null, undefined, 'sepia', 1, {}]) assert.equal(readTheme(bad), 'auto');
  assert.equal(readTheme('dark'), 'dark');
  assert.equal(themeAttr('auto'), null);
  assert.equal(themeAttr('light'), 'light');
  assert.equal(themeAttr('dark'), 'dark');
});

test('index.html: the theme button is in the top bar, and the saved theme is applied before the stylesheet paints', () => {
  assert.match(html, /<div class="actions">[\s\S]*<button id="theme-toggle" class="btn small" type="button" aria-label="[^"]+"/);
  const boot = html.match(/<script data-theme-boot>([\s\S]*?)<\/script>/);
  assert.ok(boot, 'an inline script in <head>');
  assert.ok(boot.index < html.indexOf('</head>'));
  assert.ok(boot[1].includes(`'${THEME_KEY}'`), 'reads the key theme.js writes');
  assert.doesNotMatch(boot[1], /=>|\blet\b|\bconst\b|`|\?\.|\?\?/, 'old browsers too');
});

test('lang: the theme button names the theme and the next one in every language', () => {
  for (const L of LANGS) {
    for (const t of THEMES) assert.notEqual(tr(L, `theme.${t}`), `theme.${t}`, `${L} ${t}`);
    const label = tr(L, 'theme.label', { mode: 'A', next: 'B' });
    assert.ok(label.includes('A') && label.includes('B'), L);
  }
});

/**
 * The custom properties declared in the first block with exactly this prelude, at or after `from`.
 * @param {string} prelude
 * @param {number} [from]
 */
function block(prelude, from = 0) {
  const i = css.indexOf(`${prelude} {`, from);
  assert.ok(i >= 0, `app.css has no "${prelude}" block`);
  const body = css.slice(css.indexOf('{', i) + 1, css.indexOf('}', i));
  return Object.fromEntries(body.split(';').map(d => d.split(':')).filter(p => p.length > 1 && p[0].trim().startsWith('--'))
    .map(([k, ...v]) => [k.trim(), v.join(':').trim()]));
}

test('app.css: a forced theme uses the same colours as the device scheme it copies', () => {
  const light = block(':root');
  const dark = block(':root', css.indexOf('@media (prefers-color-scheme: dark)'));
  const forcedLight = block(':root[data-theme="light"]');
  const forcedDark = block(':root[data-theme="dark"]');
  assert.deepEqual(Object.keys(forcedDark).sort(), Object.keys(dark).sort(), 'forced dark sets every token the dark scheme does');
  assert.deepEqual(Object.keys(forcedLight).sort(), Object.keys(dark).sort(), 'forced light undoes every token the dark scheme sets');
  for (const [k, v] of Object.entries(forcedDark)) assert.equal(v, dark[k], `dark ${k}`);
  for (const [k, v] of Object.entries(forcedLight)) assert.equal(v, light[k], `light ${k}`);
  assert.match(css, /:root\[data-theme="dark"\] \.sheet-panel \{[^}]*0 0 0 1px var\(--line-strong\)/, 'forced dark outlines the sheet');
});
