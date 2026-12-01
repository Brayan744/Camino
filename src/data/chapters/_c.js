// Ayudas para escribir capítulos de forma compacta.
// c(título, introducción, [[término, explicación]], [ideas del resumen], versículo?)
export const c = (title, intro, terms, summary, verse = null) => ({ title, intro, terms, summary, verse });
export const v = (ref, text) => ({ ref, text });
export const build = (list) => Object.fromEntries(list.map((x, i) => [i + 1, x]));
