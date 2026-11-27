// Estudiar: el recorrido por los pasos del informe, los indicadores y las diferencias con la presentación.
import { esc } from '../nucleo/dom.js';
import { icono } from '../ui/iconos.js';
import { ref, refs, texto } from '../ui/referencias.js';
import { PASOS, CADENA } from '../proyecto/recorrido.js';
import { INDICADORES } from '../proyecto/indicadores.js';
import { DISCREPANCIAS } from '../proyecto/discrepancias.js';
import { PREGUNTAS } from '../defensa/preguntas.js';

const TIPO = { d: ['dato', 'Dato externo'], c: ['calculado', 'Calculado'], x: ['decision', 'Decisión del proyecto'] };

export function vistaEstudiar(main) {
  main.innerHTML = `
  <h1>Estudiar el proyecto</h1>
  <p class="intro">Cada número del proyecto tiene un origen: un dato con fuente, una decisión del grupo o una fórmula. Acá están en el orden del informe, con la celda de la planilla y la página del Word donde se ve.</p>

  <section aria-labelledby="ind-t">
    <h2 id="ind-t">Los indicadores</h2>
    <ul class="indicadores-lista">
      ${INDICADORES.map((i) => `<li><a href="#/indicadores/${i.id}"><span class="ind-nombre">${esc(i.nombre)}</span><span class="ind-valor cifra">${esc(i.valor)}</span><span class="ind-resumen">${esc(i.resumen)}</span></a></li>`).join('')}
    </ul>
  </section>

  <section aria-labelledby="pasos-t">
    <h2 id="pasos-t">El proyecto, paso a paso</h2>
    <ol class="pasos-lista">
      ${PASOS.map((p) => `<li><a href="#/recorrido/${p.id}"><span class="cifra">${p.n}</span><span><b>${esc(p.titulo)}</b>${p.valores.length} valores</span>${icono('der')}</a></li>`).join('')}
    </ol>
  </section>

  <section aria-labelledby="cadena-t">
    <h2 id="cadena-t">Cómo viaja un dato por la planilla</h2>
    <ol class="cadena">
      ${CADENA.map(([h, t, r]) => `<li><b>${esc(h)}</b><span>${esc(t)}</span>${ref(r)}</li>`).join('')}
    </ol>
  </section>

  <aside class="ojo"><strong>Antes de presentar</strong><p><a href="#/discrepancias">Las ${DISCREPANCIAS.length} diferencias entre el PowerPoint y la planilla</a>, con qué decir si las marcan.</p></aside>`;
}

export function vistaPaso(main, [id]) {
  const i = Math.max(0, PASOS.findIndex((p) => p.id === id));
  const p = PASOS[i];
  const ant = PASOS[i - 1], sig = PASOS[i + 1];
  main.innerHTML = `
  <nav class="miga" aria-label="Ruta"><a href="#/estudiar">Estudiar</a></nav>
  <h1><span class="cifra tenue">${p.n}</span> ${esc(p.titulo)}</h1>
  <p class="intro">${texto(p.resumen)}</p>
  <p><a class="boton secundario" href="#/informe/${p.pagina}">${icono('informe')}Leer en el informe, pág. ${p.pagina}</a></p>
  <ul class="valores">
    ${p.valores.map((v) => `<li class="valor">
      <div class="valor-cab"><h3>${esc(v.n)}</h3><span class="etiqueta ${TIPO[v.t][0]}">${TIPO[v.t][1]}</span></div>
      <p class="valor-v cifra">${esc(v.v)}</p>
      <p>${texto(v.como)}</p>
      ${refs(v.refs)}
    </li>`).join('')}
  </ul>
  <nav class="siguiente" aria-label="Otros pasos">
    ${ant ? `<a href="#/recorrido/${ant.id}">${icono('izq')}<span><small>Anterior</small>${esc(ant.titulo)}</span></a>` : '<span></span>'}
    ${sig ? `<a href="#/recorrido/${sig.id}" class="der"><span><small>Siguiente</small>${esc(sig.titulo)}</span>${icono('der')}</a>` : `<a href="#/defensa" class="der"><span><small>Siguiente</small>Practicar la defensa</span>${icono('der')}</a>`}
  </nav>`;
}

export function vistaIndicador(main, [id]) {
  const i = Math.max(0, INDICADORES.findIndex((x) => x.id === id));
  const x = INDICADORES[i];
  const relacionadas = PREGUNTAS.filter((q) => q.tema === x.id).length;
  const sig = INDICADORES[i + 1];
  main.innerHTML = `
  <nav class="miga" aria-label="Ruta"><a href="#/estudiar">Estudiar</a></nav>
  <h1>${esc(x.nombre)}</h1>
  <p class="indicador-valor cifra">${esc(x.valor)}</p>
  <p class="intro">${texto(x.resumen)}</p>
  <div class="indicador">
    <section><h2>Qué es</h2><p>${texto(x.que)}</p>${x.formula ? `<p class="formula-ind" aria-label="Fórmula">${esc(x.formula)}</p>` : ''}</section>
    <section><h2>Cómo se calcula en la planilla</h2><p>${texto(x.calculo)}</p>${x.pasos?.length ? `<ol class="pasos-calc">${x.pasos.map((s) => `<li>${texto(s)}</li>`).join('')}</ol>` : ''}</section>
    <section><h2>Cómo se lee</h2><p>${texto(x.lectura)}</p>${x.criterio ? `<p class="criterio"><b>Criterio:</b> ${esc(x.criterio)}</p>` : ''}</section>
    ${x.ojo ? `<aside class="ojo"><strong>Cuidado</strong><p>${texto(x.ojo)}</p></aside>` : ''}
    <section><h2>Dónde está</h2>${refs(x.refs)}</section>
  </div>
  <p class="acciones">
    ${relacionadas ? `<a class="boton" href="#/defensa/${x.id}">${icono('defensa')}Practicar ${relacionadas} preguntas de este tema</a>` : ''}
    ${sig ? `<a class="boton fantasma" href="#/indicadores/${sig.id}">${esc(sig.nombre)}${icono('der')}</a>` : ''}
  </p>`;
}

export function vistaDiscrepancias(main) {
  main.innerHTML = `
  <nav class="miga" aria-label="Ruta"><a href="#/estudiar">Estudiar</a></nav>
  <h1>Presentación contra planilla</h1>
  <p class="intro">El PowerPoint tiene cifras de una versión anterior de la planilla; el informe Word final coincide con la planilla. En la defensa vale la planilla. Las marcadas como <b>a la vista</b> son las que un profesor puede leer directo en la diapositiva.</p>
  <ul class="discrepancias">
    ${DISCREPANCIAS.map((d) => `<li class="discrepancia">
      <div class="valor-cab"><h2><a href="#/diapositivas/${d.diapo}">Diapositiva ${d.diapo}</a>: ${esc(d.dato)}</h2>${d.grave ? `<span class="etiqueta grave">${icono('ojo')}A la vista</span>` : ''}</div>
      <dl class="comparacion">
        <div><dt>La diapositiva dice</dt><dd>${esc(d.diapositiva)}</dd></div>
        <div><dt>La planilla dice</dt><dd>${esc(d.planilla)}</dd></div>
      </dl>
      <p><b>Si lo marcan:</b> ${texto(d.decir)}</p>
      ${refs(d.refs)}
    </li>`).join('')}
  </ul>`;
}
