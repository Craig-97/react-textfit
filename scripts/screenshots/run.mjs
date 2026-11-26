// Renders scenes.tsx in headless Chrome and saves each `[data-shot]` section to docs/images.
// Uses the installed Chrome (or CHROME_PATH), so there's no browser to download.
//   npm run screenshots
import { build } from 'esbuild';
import { mkdir, readFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright-core';

const here = dirname(fileURLToPath(import.meta.url));
const outDir = resolve(here, '../../docs/images');

const css = `
  body { margin: 0; background: #fff; color: #1b1d2b; font-family: 'Segoe UI', system-ui, sans-serif; }
  .shot { display: inline-block; padding: 28px 32px 24px; background: #fff; }
  .shot + .shot { display: block; width: max-content; }
  h2 { margin: 0 0 20px; font-size: 17px; font-weight: 600; }
  .row { display: flex; align-items: flex-start; gap: 24px; }
  .row + .row { margin-top: 18px; padding-top: 18px; border-top: 1px solid #eceef3; }
  .label { width: 150px; flex: none; padding-top: 6px; font-size: 13px; font-weight: 600; color: #6b7083; }
  .cells { display: flex; align-items: flex-start; gap: 20px; }
  .cell { display: flex; flex-direction: column; align-items: center; gap: 6px; }
  .caption { font-size: 12px; color: #6b7083; white-space: nowrap; }
  .caption code { font-family: Consolas, monospace; font-size: 12px; color: #1b1d2b; }
  .box { box-sizing: border-box; outline: 1.5px dashed #9aa3c7; outline-offset: 2px; overflow: hidden; }
  .plain { display: flex; align-items: center; justify-content: center; white-space: nowrap; }
  .balance { height: 56px; font-weight: 700; background: #f3f5fb; border-radius: 8px; }
  .balance.plain { font-size: 40px; justify-content: flex-start; padding: 0; }
  .button { width: 140px; height: 52px; padding: 4px 10px; border-radius: 10px; background: #1f6f4a; color: #fff; font-weight: 600; }
  .button.plain { font-size: 22px; justify-content: flex-start; }
  .stake { width: 64px; height: 52px; padding: 4px 8px; border-radius: 10px; background: #2b3253; color: #fff; font-weight: 700; }
  .win { width: 190px; height: 64px; padding: 4px 10px; border-radius: 10px; background: #fff4d6; color: #8a5a00; font-weight: 800; }
  .mode { width: 190px; height: 72px; padding: 4px 8px; border-radius: 8px; background: #f3f5fb; font-weight: 600; }
  .mode.auto { height: auto; min-height: 72px; }
`;

const { outputFiles } = await build({
  entryPoints: [resolve(here, 'scenes.tsx')],
  bundle: true,
  write: false,
  format: 'iife',
  jsx: 'automatic',
  // The page gets TextFit's stylesheet below instead, as the published package injects it on import.
  loader: { '.css': 'empty' },
  define: { 'process.env.NODE_ENV': '"production"' },
  minify: true,
});
const script = outputFiles[0].text.replace(/<\/script/gi, '<\\/script');
const textFitCss = await readFile(resolve(here, '../../src/TextFit.css'), 'utf8');
const html = `<!doctype html><html><head><meta charset="utf-8"><style>${textFitCss}${css}</style></head>
<body><div id="root"></div><script>${script}</script></body></html>`;

const browser = await chromium.launch(
  process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : { channel: 'chrome' },
);
const page = await browser.newPage({ viewport: { width: 1200, height: 800 }, deviceScaleFactor: 2 });
page.on('pageerror', (error) => {
  throw error;
});
await page.setContent(html);
await page.evaluate(() => document.fonts.ready);
// Fitting runs after paint, and a resize refits after the throttle: let it settle.
await page.waitForTimeout(500);

// Caption each fitted text with the size it was fitted at.
await page.evaluate(() => {
  document.querySelectorAll('.cell').forEach((cell) => {
    const text = cell.querySelector('.rtf__text:not([data-textfit-measure])');
    const caption = cell.querySelector('.size');
    if (text && caption) caption.textContent = `fitted at ${text.style.fontSize}`;
  });
});

await mkdir(outDir, { recursive: true });
for (const shot of await page.locator('[data-shot]').all()) {
  const name = await shot.getAttribute('data-shot');
  await shot.screenshot({ path: resolve(outDir, `${name}.png`) });
  console.log(`docs/images/${name}.png`);
}

await browser.close();
