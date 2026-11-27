// npm test: valida que todo lo que cita el sitio exista en los archivos y que las cifras clave coincidan con la planilla.
import assert from 'node:assert/strict';
import { HOJAS } from '../src/archivos/planilla.js';
import { PAGINAS, SECCIONES } from '../src/archivos/informe.js';
import { PREGUNTAS, NIVELES, TEMAS } from '../src/defensa/preguntas.js';
import { INDICADORES } from '../src/proyecto/indicadores.js';
import { PASOS, CADENA } from '../src/proyecto/recorrido.js';
import { DISCREPANCIAS } from '../src/proyecto/discrepancias.js';
import { GUION } from '../src/presentacion/guion.js';
import { analizar, seccionDe } from '../src/ui/referencias.js';
import { formulaConEnlaces, DIAPOSITIVAS } from '../src/vistas/archivos.js';
import { diasParaLaDefensa } from '../src/ui/armazon.js';

let fallas = 0;
const prueba = (nombre, fn) => { try { fn(); console.log('ok  ', nombre); } catch (e) { fallas++; console.error('FALLA', nombre, '\n     ', e.message); } };
const hoja = (n) => HOJAS.find((h) => h.nombre === n);
const valor = (r) => { const [h, c] = r.split('!'); return hoja(h)?.celdas[c]?.v; };

function revisarRef(r, donde) {
  const x = analizar(r);
  assert.ok(x, `${donde}: referencia ilegible «${r}»`);
  if (x.tipo === 'celda') assert.ok(hoja(x.hoja)?.celdas[x.celda], `${donde}: la celda ${r} no existe o está vacía`);
  if (x.tipo === 'pagina') assert.ok(x.n >= 1 && x.n <= PAGINAS, `${donde}: página ${x.n} fuera del informe`);
  if (x.tipo === 'diapo') assert.ok(x.n >= 1 && x.n <= DIAPOSITIVAS, `${donde}: diapositiva ${x.n} no existe`);
}

prueba('todas las referencias existen', () => {
  PREGUNTAS.forEach((q) => q.refs.forEach((r) => revisarRef(r, q.id)));
  INDICADORES.forEach((i) => i.refs.forEach((r) => revisarRef(r, i.id)));
  PASOS.forEach((p) => p.valores.forEach((v) => v.refs.forEach((r) => revisarRef(r, `${p.id}/${v.n}`))));
  CADENA.forEach(([h, , r]) => revisarRef(r, `cadena ${h}`));
  DISCREPANCIAS.forEach((d) => d.refs.forEach((r) => revisarRef(r, d.id)));
  GUION.forEach((g) => g.refs.forEach((r) => revisarRef(r, `guion ${g.diapo}`)));
});

prueba('preguntas: ids únicos, nivel y tema válidos, respuesta con respaldo', () => {
  const ids = new Set();
  for (const q of PREGUNTAS) {
    assert.ok(!ids.has(q.id), `id repetido ${q.id}`); ids.add(q.id);
    assert.ok(NIVELES.some((n) => n.n === q.nivel), `${q.id}: nivel ${q.nivel}`);
    assert.ok(TEMAS[q.tema], `${q.id}: tema ${q.tema}`);
    assert.ok(q.p.endsWith('?') || q.p.endsWith('»') || q.p.endsWith('.'), `${q.id}: la pregunta no termina bien`);
    assert.ok(q.r.length > 80, `${q.id}: respuesta demasiado corta`);
    assert.ok(q.refs.length >= 1, `${q.id}: sin referencias`);
  }
  for (const n of NIVELES) assert.ok(PREGUNTAS.filter((q) => q.nivel === n.n).length >= 25, `nivel ${n.n} con menos de 25 preguntas`);
});

prueba('guion: una entrada por diapositiva, cada una con celda y página para los otros soportes', () => {
  assert.equal(GUION.length, DIAPOSITIVAS);
  GUION.forEach((g, i) => {
    assert.equal(g.diapo, i + 1);
    const tipos = g.refs.map((r) => analizar(r).tipo);
    assert.ok(tipos.includes('celda') && tipos.includes('pagina'), `guion ${g.diapo}: falta celda o página`);
  });
});

prueba('las cifras que repite el sitio coinciden con la planilla', () => {
  const esperado = {
    'FF!B88': '$978.434.847', 'FF!B89': '61,6 %', 'B-C!B23': '1,433', 'Fuentes y usos!B24': '$455.639.041',
    'Inversiones!D37': '$453.499.428', 'FF!B31': '20,0 %', 'Ingresos!B10': '$32.400.000', 'Playas!C165': '158',
    'Demanda!C10': '13', 'Demanda!G10': '58', 'CF y CV!D29': '177.752.195', 'FF!G77': '$338.974.421',
  };
  for (const [r, v] of Object.entries(esperado)) assert.equal(valor(r), v, r);
  assert.match(valor('FF!C86'), /^2,4\d/);
  assert.match(valor('FF!C87'), /^3,0\d/);
});

prueba('las discrepancias citan la cifra correcta de la planilla', () => {
  const d = Object.fromEntries(DISCREPANCIAS.map((x) => [x.id, x]));
  assert.equal(d.tir.planilla, '61,6 %');
  assert.ok(valor('B-C!B23').startsWith(d.bc.planilla));
});

prueba('índice del informe: coincide con el Word (9.8 VAN en la página 70)', () => {
  assert.equal(PAGINAS, 82);
  assert.equal(SECCIONES.find((s) => s.titulo.startsWith('9.8.')).pagina, 70);
  assert.equal(seccionDe(71).titulo.startsWith('9.11.'), true);
});

prueba('fórmulas: las referencias se vuelven enlaces a la hoja correcta', () => {
  const html = formulaConEnlaces("='CF y CV'!D12+B6*FF!$B$32", 'FF');
  assert.ok(html.includes('href="#/planilla/CF%20y%20CV/D12"'));
  assert.ok(html.includes('href="#/planilla/FF/B6"'));
  assert.ok(html.includes('href="#/planilla/FF/B32"'));
  assert.ok(!formulaConEnlaces('=SI.ERROR(TIR(B81:G81);"no existe")', 'FF').includes('TIR</a>'));
});

prueba('cuenta regresiva al 3 de diciembre', () => {
  assert.equal(diasParaLaDefensa(new Date(2026, 10, 27, 23, 59)), 6);
  assert.equal(diasParaLaDefensa(new Date(2026, 11, 3, 8)), 0);
});

if (fallas) { console.error(`\n${fallas} prueba(s) fallaron`); process.exit(1); }
console.log(`\nTodo en orden: ${PREGUNTAS.length} preguntas, ${GUION.length} pasos de guion, ${DISCREPANCIAS.length} discrepancias.`);
