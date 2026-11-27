// Referencias a los archivos del proyecto, escritas en forma corta en el contenido:
//   'FF!B88'        celda de la planilla (hoja!celda)       → #/planilla/FF/B88
//   'p70'           página del informe (Word)                → #/informe/70
//   'd13'           diapositiva de la presentación           → #/diapositivas/13
//   'cp236'         Córdoba Padilla, página del libro        (bibliografía, sin enlace)
//   'av'            Arboleda Vélez, cap. 3, Apéndice 3       (bibliografía, sin enlace)
import { esc } from '../nucleo/dom.js';
import { SECCIONES } from '../archivos/informe.js';
import { icono } from './iconos.js';

export function analizar(r) {
  let m;
  if ((m = r.match(/^(.+)!([A-Z]+\d+)$/))) return { tipo: 'celda', hoja: m[1], celda: m[2] };
  if ((m = r.match(/^p(\d+)$/))) return { tipo: 'pagina', n: +m[1] };
  if ((m = r.match(/^d(\d+)$/))) return { tipo: 'diapo', n: +m[1] };
  if ((m = r.match(/^cp(\d+)$/))) return { tipo: 'libro', texto: `Córdoba Padilla, p. ${m[1]}` };
  if (r === 'av') return { tipo: 'libro', texto: 'Arboleda Vélez, cap. 3, Apéndice 3' };
  return null;
}

// Sección del informe que contiene una página (la última que empieza en o antes de ella)
export const seccionDe = (n) => SECCIONES.filter((s) => s.pagina <= n).at(-1);
const numeroSeccion = (s) => s?.titulo.match(/^(Paso \d+|\d+\.\d+|Anexo A|Bibliografía)/)?.[1] ?? '';
// En la página 70 empiezan 9.7, 9.8 y 9.9: se muestra «9.7 a 9.9» y no solo la última
function seccionesDe(n) {
  const en = SECCIONES.filter((s) => s.pagina === n && !s.titulo.startsWith('Paso'));
  if (en.length > 1) return `${numeroSeccion(en[0])} a ${numeroSeccion(en.at(-1))}`;
  return numeroSeccion(en[0] ?? seccionDe(n));
}

export function ref(r) {
  const x = analizar(r);
  if (!x) return '';
  if (x.tipo === 'celda') return `<a class="ref" href="#/planilla/${encodeURIComponent(x.hoja)}/${x.celda}">${icono('planilla')}<span>Planilla <b>${esc(x.hoja)}!${x.celda}</b></span></a>`;
  if (x.tipo === 'pagina') return `<a class="ref" href="#/informe/${x.n}">${icono('informe')}<span>Informe <b>${seccionesDe(x.n)}</b>, pág. ${x.n}</span></a>`;
  if (x.tipo === 'diapo') return `<a class="ref" href="#/diapositivas/${x.n}">${icono('diapo')}<span>Diapositiva <b>${x.n}</b></span></a>`;
  return `<span class="ref">${icono('libro')}<span>${esc(x.texto)}</span></span>`;
}
export const refs = (lista = []) => (lista.length ? `<ul class="refs" aria-label="Dónde está">${lista.map((r) => `<li>${ref(r)}</li>`).join('')}</ul>` : '');

// Texto con **negrita** mínima; todo lo demás se escapa
export const texto = (s) => esc(s).replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');
