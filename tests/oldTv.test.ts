import { readdirSync, readFileSync } from 'node:fs';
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
