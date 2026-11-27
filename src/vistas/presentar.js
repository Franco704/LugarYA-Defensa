// Presentar: el guion de la exposición paso a paso, con el soporte que elija el grupo detrás
// (diapositivas, planilla o informe), qué decir, de dónde sale cada número y un cronómetro de ensayo.
import { $, esc } from '../nucleo/dom.js';
import { almacen } from '../nucleo/almacen.js';
import { icono } from '../ui/iconos.js';
import { analizar, refs } from '../ui/referencias.js';
import { GUION } from '../presentacion/guion.js';
import { discrepanciasDe } from '../proyecto/discrepancias.js';
import { HOJAS } from '../archivos/planilla.js';
import { imagenDiapo, imagenPagina, pintarHoja, flechas } from './archivos.js';

const SOPORTES = {
  diapositivas: ['Diapositivas', 'diapo', 'Lo que va a ver el tribunal.'],
  planilla: ['Planilla', 'planilla', 'Para mostrar de dónde sale cada número.'],
  informe: ['Informe', 'informe', 'Para seguir el Word sección por sección.'],
};
const TOTAL = GUION.reduce((s, g) => s + g.segundos, 0);
const mmss = (s) => `${Math.floor(s / 60)}:${String(Math.round(s) % 60).padStart(2, '0')}`;
let inicioEnsayo = null; // el cronómetro sigue corriendo al pasar de paso

export function vistaPresentar(main, [soporteUrl, pasoUrl]) {
  const soporte = SOPORTES[soporteUrl] ? soporteUrl : null;
  if (!soporte) return elegir(main);
  almacen.guardar('ly-soporte', soporte);
  const i = Math.min(GUION.length, Math.max(1, parseInt(pasoUrl, 10) || 1)) - 1;
  const g = GUION[i];
  inicioEnsayo ??= Date.now();
  const transcurrido = GUION.slice(0, i).reduce((s, x) => s + x.segundos, 0);
  const ds = soporte === 'diapositivas' ? discrepanciasDe(g.diapo) : [];

  main.innerHTML = `
  <div class="presentacion">
    <header class="pres-cab">
      <p class="pres-paso"><span class="cifra">${i + 1}</span>/${GUION.length} <b>${esc(g.titulo)}</b></p>
      <p class="pres-reloj"><span class="cifra" data-crono>0:00</span> <span class="tenue">al terminar este paso deberías ir por ${mmss(transcurrido + g.segundos)} (total ${mmss(TOTAL)})</span></p>
      <nav class="pres-soporte" aria-label="Soporte">${Object.entries(SOPORTES).map(([k, [t, ic]]) => `<a href="#/presentar/${k}/${i + 1}" ${k === soporte ? 'aria-current="page"' : ''}>${icono(ic)}<span>${t}</span></a>`).join('')}</nav>
      <div class="pres-botones">
        <button class="boton fantasma" type="button" data-reiniciar>Reiniciar reloj</button>
        <button class="boton-icono" type="button" data-completa aria-label="Pantalla completa">${icono('completa')}</button>
      </div>
    </header>
    <div class="pres-cuerpo">
      <div class="pres-soporte-vista" data-vista></div>
      <aside class="pres-guion">
        <h2>Qué decir</h2>
        <ul>${g.decir.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>
        ${ds.map((d) => `<div class="ojo"><strong>En pantalla dice ${esc(d.diapositiva)}</strong><p>Decí: ${esc(d.planilla)}.</p></div>`).join('')}
        <h3>Respaldo</h3>
        ${refs(g.refs)}
      </aside>
    </div>
    <nav class="pres-nav" aria-label="Pasos">
      <a class="boton fantasma" href="#/presentar/${soporte}/${i}" ${i === 0 ? 'aria-disabled="true" tabindex="-1"' : ''}>${icono('izq')}Anterior</a>
      <progress max="${GUION.length}" value="${i + 1}" aria-label="Avance de la exposición"></progress>
      <a class="boton" href="#/presentar/${soporte}/${i + 2}" ${i === GUION.length - 1 ? 'aria-disabled="true" tabindex="-1"' : ''}>Siguiente${icono('der')}</a>
    </nav>
  </div>`;

  pintarSoporte($('[data-vista]', main), soporte, g);

  const crono = $('[data-crono]', main);
  const tic = () => {
    const s = (Date.now() - inicioEnsayo) / 1000;
    crono.textContent = mmss(s);
    crono.classList.toggle('atrasado', s > transcurrido + g.segundos);
  };
  tic();
  const intervalo = setInterval(tic, 1000);
  $('[data-reiniciar]', main).onclick = () => { inicioEnsayo = Date.now(); tic(); };
  $('[data-completa]', main).onclick = () => {
    if (document.fullscreenElement) document.exitFullscreen?.();
    else document.documentElement.requestFullscreen?.().catch(() => {});
  };
  const quitarFlechas = flechas((d) => { const m = i + 1 + d; if (m >= 1 && m <= GUION.length) location.hash = `#/presentar/${soporte}/${m}`; });
  return () => { clearInterval(intervalo); quitarFlechas(); };
}

function pintarSoporte(cont, soporte, g) {
  if (soporte === 'diapositivas') {
    cont.innerHTML = `<figure class="diapo"><img src="${imagenDiapo(g.diapo)}" alt="Diapositiva ${g.diapo}: ${esc(g.titulo)}" width="1600" height="900"></figure>`;
    return;
  }
  const lista = g.refs.map(analizar);
  if (soporte === 'planilla') {
    const c = lista.find((x) => x?.tipo === 'celda');
    const hoja = HOJAS.find((h) => h.nombre === c.hoja);
    cont.innerHTML = `<p class="pres-donde"><a href="#/planilla/${encodeURIComponent(c.hoja)}/${c.celda}">Hoja ${esc(c.hoja)}, celda ${c.celda}</a></p><div class="planilla-mini"></div>`;
    pintarHoja($('.planilla-mini', cont), hoja, c.celda);
    return;
  }
  const p = lista.find((x) => x?.tipo === 'pagina');
  cont.innerHTML = `<p class="pres-donde"><a href="#/informe/${p.n}">Informe, página ${p.n}</a></p><figure class="hoja-papel"><img src="${imagenPagina(p.n)}" alt="Página ${p.n} del informe" width="1100" height="1556"></figure>`;
}

function elegir(main) {
  const ultimo = almacen.leer('ly-soporte', 'diapositivas');
  main.innerHTML = `
  <h1>Ensayar la presentación</h1>
  <p class="intro">El mismo guion de ${GUION.length} pasos, unos ${Math.round(TOTAL / 60)} minutos. Elegí qué querés tener detrás mientras hablás; en cualquier paso se puede cambiar de soporte. Las cifras del guion son las de la planilla final, aunque la diapositiva diga otra cosa.</p>
  <ul class="soportes">
    ${Object.entries(SOPORTES).map(([k, [t, ic, d]]) => `<li><a href="#/presentar/${k}/1" class="${k === ultimo ? 'ultimo' : ''}">${icono(ic)}<span><b>${t}</b>${d}</span></a></li>`).join('')}
  </ul>
  <p class="tenue">Teclado: flechas para avanzar y retroceder. El cronómetro empieza en el primer paso y marca en rojo si vas atrasado.</p>
  <h2>El guion completo</h2>
  <ol class="guion-completo">
    ${GUION.map((g, i) => `<li><a href="#/presentar/${ultimo}/${i + 1}"><b>${esc(g.titulo)}</b> <span class="tenue">${g.segundos} s</span></a><ul>${g.decir.map((x) => `<li>${esc(x)}</li>`).join('')}</ul></li>`).join('')}
  </ol>`;
  inicioEnsayo = null;
}
