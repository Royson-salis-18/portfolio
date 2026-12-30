import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const distDir = resolve(root, 'v2/dist');
mkdirSync(distDir, { recursive: true });

const cssFiles = [
  'v2/css/style.css',
  'v2/css/v2-shell.css',
  'v2/css/desktop-experience.css',
  'v2/css/unslop.css',
  'v2/css/sheet.css',
  'v2/css/mobile-experience.css',
];

const jsFiles = [
  'v2/js/script.js',
  'v2/js/intro.js',
  'v2/js/xr-interactive.js',
  'v2/js/site-motion.js',
  'v2/js/hero-motion.js',
  'v2/js/hero.js',
  'v2/js/robot.js',
  'v2/js/experience-wireframes.js',
  'v2/js/v2-shell.js',
  'v2/js/experience-audio.js',
  'v2/js/mobile.js',
  'v2/js/analytics.js',
  'v2/js/sheet.js',
];

function minifyCss(css) {
  const strings = [];
  let out = css.replace(/(["'])(?:\\.|(?!\1)[^\\\r\n])*\1/g, (m) => {
    strings.push(m);
    return `__STR_${strings.length - 1}__`;
  });
  out = out
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .replace(/\s+/g, ' ')
    .replace(/\s*([{}:;,])\s*/g, '$1')
    .replace(/;}/g, '}')
    .replace(/__STR_(\d+)__/g, (_, i) => strings[Number(i)])
    .trim();
  return out;
}

function trimJsLines(js) {
  return js
    .replace(/\/\*[\s\S]*?\*\//g, (m, offset, str) => {
      const before = str.slice(Math.max(0, offset - 2), offset);
      return before.includes("'") || before.includes('"') || before.includes('`') ? m : '';
    })
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => line.length > 0 && !line.startsWith('//'))
    .join('\n');
}

let rawCssBytes = 0;
const bundledCss = cssFiles
  .map((rel) => {
    const content = readFileSync(resolve(root, rel), 'utf8');
    rawCssBytes += Buffer.byteLength(content);
    return minifyCss(content);
  })
  .join('\n');

const cssOutPath = resolve(distDir, 'app.min.css');
writeFileSync(cssOutPath, bundledCss, 'utf8');

let rawJsBytes = 0;
const bundledJs = jsFiles
  .map((rel) => {
    const content = readFileSync(resolve(root, rel), 'utf8');
    rawJsBytes += Buffer.byteLength(content);
    return trimJsLines(content);
  })
  .join('\n;\n');

const jsOutPath = resolve(distDir, 'app.min.js');
writeFileSync(jsOutPath, bundledJs, 'utf8');

// Verify generated JS bundle parses cleanly
execFileSync(process.execPath, ['--check', jsOutPath], { stdio: 'inherit' });

const cssOutBytes = Buffer.byteLength(bundledCss);
const jsOutBytes = Buffer.byteLength(bundledJs);
console.log(
  `Built v2/dist/app.min.css: ${(rawCssBytes / 1024).toFixed(1)} KB -> ${(cssOutBytes / 1024).toFixed(1)} KB (${cssFiles.length} files -> 1)`
);
console.log(
  `Built v2/dist/app.min.js:  ${(rawJsBytes / 1024).toFixed(1)} KB -> ${(jsOutBytes / 1024).toFixed(1)} KB (${jsFiles.length} files -> 1)`
);
