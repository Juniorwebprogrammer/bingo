// Los televisores antiguos (LG webOS 5 = Chrome 68) no entienden min(), inset ni gap en filas flex.
// Se usa vmin, que en apaisado sigue al alto, y esta consulta para las pantallas en vertical
export const PORTRAIT = '@media (orientation: portrait)';
