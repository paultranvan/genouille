#!/usr/bin/env node
// Rasterizes resources/*.svg into the PNGs @capacitor/assets expects, then
// regenerates the Android launcher icons and launch screens from them.

import { Resvg } from '@resvg/resvg-js';
import { spawnSync } from 'node:child_process';
import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');

function rasterize(svgPath, outPath, width) {
  const png = new Resvg(readFileSync(resolve(root, svgPath)), {
    fitTo: { mode: 'width', value: width },
  })
    .render()
    .asPng();
  mkdirSync(dirname(resolve(root, outPath)), { recursive: true });
  writeFileSync(resolve(root, outPath), png);
  console.log(`  rendered ${outPath} (${width}px)`);
}

console.log('Rasterizing SVG sources...');
rasterize('resources/icon.svg', 'resources/icon.png', 1024);
rasterize('resources/icon-foreground.svg', 'resources/icon-foreground.png', 1024);
rasterize('resources/icon-background.svg', 'resources/icon-background.png', 1024);
rasterize('resources/splash.svg', 'resources/splash.png', 2732);
rasterize('resources/splash-dark.svg', 'resources/splash-dark.png', 2732);

copyFileSync(resolve(root, 'resources/icon.svg'), resolve(root, 'public/favicon.svg'));
console.log('  copied public/favicon.svg');

if (!existsSync(resolve(root, 'android'))) {
  console.log('No android/ project: skipping the native assets.');
  process.exit(0);
}

console.log('Generating the Android assets...');
const generated = spawnSync(
  'npx',
  [
    'capacitor-assets',
    'generate',
    // Name the platform: without it the tool also generates PWA icons and a
    // web manifest nobody asked for.
    '--android',
    '--assetPath',
    'resources',
  ],
  { stdio: 'inherit', cwd: root },
);
if (generated.status !== 0) process.exit(generated.status ?? 1);

// capacitor-assets writes the adaptive icon layers at the legacy launcher
// sizes. The adaptive icon spec wants 108 dp layers, i.e. 2.25 times larger,
// or the icon looks blurry on the launch screen. Render them at spec size.
console.log('Rendering the adaptive icon layers at spec size...');
const densities = { ldpi: 81, mdpi: 108, hdpi: 162, xhdpi: 216, xxhdpi: 324, xxxhdpi: 432 };
for (const [density, size] of Object.entries(densities)) {
  const dir = `android/app/src/main/res/mipmap-${density}`;
  rasterize('resources/icon-foreground.svg', `${dir}/ic_launcher_foreground.png`, size);
  rasterize('resources/icon-background.svg', `${dir}/ic_launcher_background.png`, size);
}
console.log('Done.');
