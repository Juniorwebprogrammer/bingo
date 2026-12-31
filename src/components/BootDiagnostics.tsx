// Es JavaScript antiguo y va en línea para que funcione aunque el resto de la app no cargue.
// 1. Añade globalThis, que falta en Chrome 68 y lo usa Next nada más arrancar.
// 2. En un televisor no hay consola: si no llega a conectar, lo explica en la propia pantalla
const SCRIPT = `(function () {
  if (typeof globalThis === 'undefined') window.globalThis = window;
  var errors = [];
  var log = console.error;
  console.error = function () {
    errors.push(String(arguments[0]));
    return log.apply(console, arguments);
  };
  window.addEventListener('error', function (event) {
    var file = event.target && (event.target.src || event.target.href);
    errors.push(event.message || 'No se pudo cargar ' + file);
  }, true);
  setTimeout(function () {
    var help = document.getElementById('boot-help');
    if (!help) return;
    help.style.cssText = 'margin-top:4vmin;font-size:2.5vmin;white-space:pre-wrap;word-break:break-word;opacity:0.8';
    help.textContent = 'Está tardando demasiado.\\n' + (errors[0] || 'Sin errores registrados') + '\\n' + navigator.userAgent;
  }, 15000);
})();`;

export function BootDiagnostics() {
  return <script dangerouslySetInnerHTML={{ __html: SCRIPT }} />;
}
