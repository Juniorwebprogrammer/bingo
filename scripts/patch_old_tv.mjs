// Se ejecuta solo después de `npm run build` (postbuild).
// Chrome 68 (LG webOS 5) no tiene globalThis y Next lo usa en sus archivos. Como se ejecutan en
// cualquier orden, sobre todo desde la caché, cada uno tiene que definirlo antes de empezar.
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const CHUNKS = join(import.meta.dirname, '../.next/static/chunks');
const SHIM = 'self.globalThis||(self.globalThis=self);\n';

const files = readdirSync(CHUNKS, { recursive: true }).filter((file) => file.endsWith('.js'));
for (const file of files) {
  const path = join(CHUNKS, file);
  const code = readFileSync(path, 'utf8');
  if (!code.startsWith(SHIM)) writeFileSync(path, SHIM + code);
}
console.log(`Televisores antiguos: ${files.length} archivos preparados`);
