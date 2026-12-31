import { execFileSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { expect, it } from 'vitest';
import pkg from '../package.json';

// LG webOS 5 (2020) usa Chrome 68. Con algo más moderno, la tele se queda en «Conectando…»
const SRC = resolve(__dirname, '../src');
const files = (readdirSync(SRC, { recursive: true }) as string[]).filter((file) => /\.tsx?$/.test(file));

it('el JavaScript se compila para Chrome 68', () => {
  expect(pkg.browserslist).toContain('chrome 68');
  expect(pkg.scripts.postbuild).toContain('patch_old_tv');
});

it.each([
  ['inset', /\binset:/],
  ['min() o max() de CSS', /['`][^'`\n]*(?<!Math\.)\b(min|max|clamp)\(\d/],
])('los estilos no usan %s', (_, pattern) => {
  expect(files.filter((file) => pattern.test(readFileSync(join(SRC, file), 'utf8')))).toEqual([]);
});

it.each(['chunks', 'immutable/chunks'])('prepara los archivos de static/%s, una sola vez', (folder) => {
  const dir = mkdtempSync(join(tmpdir(), 'static-'));
  const file = join(dir, folder, 'app.js');
  mkdirSync(join(dir, folder), { recursive: true });
  writeFileSync(file, 'globalThis.x = 1;');
  const patch = () => execFileSync('node', [resolve(__dirname, '../scripts/patch_old_tv.mjs'), dir]);

  patch();
  patch();

  expect(readFileSync(file, 'utf8')).toBe('self.globalThis||(self.globalThis=self);\nglobalThis.x = 1;');
  rmSync(dir, { recursive: true });
});
