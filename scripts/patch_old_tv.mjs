// Se ejecuta solo después de `npm run build` (postbuild).
// Chrome 68 (LG webOS 5) no tiene globalThis y Next lo usa en sus archivos. Como se ejecutan en
// cualquier orden, sobre todo desde la caché, cada uno tiene que definirlo antes de empezar.
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

// En Vercel van a static/immutable/chunks y en local a static/chunks: se recorre todo static.
// La carpeta se puede pasar como argumento para probar el script
const STATIC = process.argv[2] ?? join(import.meta.dirname, '../.next/static');
const SHIM = 'self.globalThis||(self.globalThis=self);\n';

const files = readdirSync(STATIC, { recursive: true }).filter((file) => file.endsWith('.js'));
// Mejor que falle la compilación a publicar algo que no arranca en los televisores
if (files.length === 0) throw new Error(`No hay archivos JavaScript en ${STATIC}`);
for (const file of files) {
  const path = join(STATIC, file);
  const code = readFileSync(path, 'utf8');
  if (!code.startsWith(SHIM)) writeFileSync(path, SHIM + code);
}
console.log(`Televisores antiguos: ${files.length} archivos preparados`);
