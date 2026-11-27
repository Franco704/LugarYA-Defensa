// Archivos del proyecto: la planilla como grilla navegable (tocar una celda muestra su fórmula, con enlaces
// a las celdas de las que depende), el informe Word página por página y las diapositivas.
import { $, esc } from '../nucleo/dom.js';
import { icono } from '../ui/iconos.js';
import { refs, seccionDe } from '../ui/referencias.js';
import { HOJAS } from '../archivos/planilla.js';
import { PAGINAS, SECCIONES } from '../archivos/informe.js';
import { discrepanciasDe } from '../proyecto/discrepancias.js';
import { GUION } from '../presentacion/guion.js';

export const DIAPOSITIVAS = 20;
export const imagenDiapo = (n) => `imagenes/diapositivas/${String(n).padStart(3, '0')}.webp`;
export const imagenPagina = (n) => `imagenes/informe/${String(n).padStart(3, '0')}.webp`;
const acotar = (n, max) => Math.min(max, Math.max(1, Number.isFinite(n) ? n : 1));

export function vistaArchivos(main) {
  main.innerHTML = `
  <h1>Los archivos del proyecto</h1>
  <p class="intro">Las versiones finales que se entregaron. Todo lo que cita este sitio enlaza acá: una celda, una página o una diapositiva.</p>
  <ul class="archivos">
    <li><a href="#/planilla/FF/B88">${icono('planilla')}<span><b>Planilla</b>LugarYa_Excel_Final_Entrega_2026.xlsx · ${HOJAS.length} hojas. Tocá una celda para ver su fórmula.</span></a></li>
    <li><a href="#/informe/1">${icono('informe')}<span><b>Informe</b>LugarYa_TFI_Economia_2026_Final.docx · ${PAGINAS} páginas, con índice por sección.</span></a></li>
    <li><a href="#/diapositivas">${icono('diapo')}<span><b>Diapositivas</b>TFI - Economía.pptx · ${DIAPOSITIVAS} diapositivas, con las que tienen cifras viejas marcadas.</span></a></li>
  </ul>
  <p class="tenue">Las imágenes del informe y de las diapositivas se generaron con LibreOffice; la paginación coincide con el índice del Word.</p>`;
}

// ---------- Planilla ----------
const letra = (n) => { let s = ''; for (n++; n; n = Math.floor((n - 1) / 26)) s = String.fromCharCode(65 + ((n - 1) % 26)) + s; return s; };
const TIPOS = { dato: 'Dato cargado a mano', formula: 'Fórmula de la misma hoja', vinculo: 'Fórmula que trae un valor de otra hoja', decision: 'Decisión del proyecto', clave: 'Resultado principal', total: 'Total o resultado', cab: 'Encabezado', negrita: 'Rótulo' };

// Las referencias de una fórmula se vuelven enlaces: 'CF y CV'!D12, FF!B6, B81 (misma hoja)
const REF = /(?:'([^']+)'|\b([A-Za-z][\w-]*))!\$?([A-Z]{1,3})\$?(\d+)|(?<![\w!$.])\$?([A-Z]{1,3})\$?(\d+)(?![\w(])/g;
export function formulaConEnlaces(f, hoja) {
  let out = '', ultimo = 0;
  for (const m of f.matchAll(REF)) {
    const h = m[1] || m[2] || hoja;
    const celda = (m[3] || m[5]) + (m[4] || m[6]);
    out += esc(f.slice(ultimo, m.index)) + `<a href="#/planilla/${encodeURIComponent(h)}/${celda}">${esc(m[0])}</a>`;
    ultimo = m.index + m[0].length;
  }
  return out + esc(f.slice(ultimo));
}

export function pintarHoja(cont, hoja, sel) {
  // La columna A (rótulos) queda fija a la izquierda, más angosta en el celular: así se ve el rótulo junto al número
  const tope = matchMedia('(max-width: 699px)').matches ? 132 : 260;
  const ancho = (c) => Math.min(c === 'A' ? tope : 380, Math.max(44, Math.round((hoja.anchos[c] || 10) * 7.2)));
  const columnas = Array.from({ length: hoja.cols }, (_, c) => ancho(letra(c)));
  let filas = '';
  for (let r = 1; r <= hoja.filas; r++) {
    let tds = '';
    for (let c = 0; c < hoja.cols; c++) {
      const id = letra(c) + r, x = hoja.celdas[id];
      tds += x ? `<td data-c="${id}" class="${x.t || ''}${x.f ? ' con-f' : ''}${id === sel ? ' sel' : ''}" tabindex="0">${esc(x.v)}</td>` : '<td></td>';
    }
    filas += `<tr><th scope="row">${r}</th>${tds}</tr>`;
  }
  // table-layout: fixed solo respeta los anchos si la tabla tiene ancho explícito
  cont.innerHTML = `<div class="grilla" tabindex="-1"><table style="width:${40 + columnas.reduce((a, b) => a + b, 0)}px">
    <colgroup><col class="col-n">${columnas.map((w) => `<col style="width:${w}px">`).join('')}</colgroup>
    <thead><tr><th></th>${Array.from({ length: hoja.cols }, (_, c) => `<th scope="col">${letra(c)}</th>`).join('')}</tr></thead>
    <tbody>${filas}</tbody></table></div>`;
  const td = sel && $(`[data-c="${sel}"]`, cont);
  if (td) {
    const g = $('.grilla', cont);
    g.scrollTop = td.offsetTop - g.clientHeight / 2;
    g.scrollLeft = Math.max(0, td.offsetLeft + td.offsetWidth - g.clientWidth + 16); // lo justo para verla
  }
}

function infoCelda(hoja, id) {
  const x = hoja.celdas[id];
  if (!x) return `<p class="tenue">La celda ${esc(id)} está vacía.</p>`;
  return `
    <p class="celda-id cifra">${esc(hoja.nombre)}!${id}</p>
    <p class="celda-valor cifra">${esc(x.v) || '—'}</p>
    ${x.t ? `<p class="celda-tipo"><span class="muestra ${x.t}"></span>${TIPOS[x.t]}</p>` : ''}
    ${x.f ? `<p class="celda-f-t">Fórmula</p><p class="celda-f">${formulaConEnlaces(x.f, hoja.nombre)}</p>` : '<p class="tenue">Valor escrito, sin fórmula.</p>'}`;
}

export function vistaPlanilla(main, [hojaUrl, celdaUrl]) {
  const nombre = hojaUrl ? decodeURIComponent(hojaUrl) : 'FF';
  const hoja = HOJAS.find((h) => h.nombre === nombre) ?? HOJAS.find((h) => h.nombre === 'FF');
  const sel = celdaUrl && /^[A-Z]+\d+$/.test(celdaUrl) ? celdaUrl : null;
  main.innerHTML = `
  <nav class="miga" aria-label="Ruta"><a href="#/archivos">Archivos</a></nav>
  <h1 class="h-compacto">Planilla: hoja ${esc(hoja.nombre)}</h1>
  <nav class="pestañas" aria-label="Hojas">${HOJAS.map((h) => `<a href="#/planilla/${encodeURIComponent(h.nombre)}" ${h === hoja ? 'aria-current="page"' : ''}>${esc(h.nombre)}</a>`).join('')}</nav>
  <div class="planilla">
    <div data-hoja></div>
    <aside class="celda-info" aria-live="polite" aria-label="Celda seleccionada">${sel ? infoCelda(hoja, sel) : '<p class="tenue">Tocá una celda para ver su valor y su fórmula. Las referencias de la fórmula son enlaces: así se sigue un número hasta su origen.</p>'}</aside>
  </div>
  <ul class="leyenda" aria-label="Qué significan los colores">
    <li><span class="muestra dato"></span>Dato cargado a mano</li><li><span class="muestra vinculo"></span>Trae un valor de otra hoja</li>
    <li><span class="muestra decision"></span>Decisión del proyecto</li><li><span class="muestra clave"></span>Resultado principal</li>
    <li><span class="muestra con-f"></span>Tiene fórmula</li>
  </ul>`;
  const cont = $('[data-hoja]', main);
  pintarHoja(cont, hoja, sel);
  const elegir = (td) => {
    cont.querySelector('.sel')?.classList.remove('sel');
    td.classList.add('sel');
    $('.celda-info', main).innerHTML = infoCelda(hoja, td.dataset.c);
    history.replaceState(null, '', `#/planilla/${encodeURIComponent(hoja.nombre)}/${td.dataset.c}`);
  };
  cont.addEventListener('click', (e) => { const td = e.target.closest('td[data-c]'); if (td) elegir(td); });
  cont.addEventListener('keydown', (e) => { const td = e.target.closest('td[data-c]'); if (td && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); elegir(td); } });
  if (sel) $('.celda-info', main).scrollIntoView?.({ block: 'nearest' });
}

// ---------- Informe ----------
export function vistaInforme(main, [nUrl]) {
  const n = acotar(parseInt(nUrl, 10), PAGINAS);
  const s = seccionDe(n);
  main.innerHTML = `
  <nav class="miga" aria-label="Ruta"><a href="#/archivos">Archivos</a></nav>
  <h1 class="h-compacto">Informe, página ${n}</h1>
  <div class="visor-barra">
    <a class="boton-icono" href="#/informe/${n - 1}" aria-label="Página anterior" ${n === 1 ? 'aria-disabled="true" tabindex="-1"' : ''}>${icono('izq')}</a>
    <label class="campo-pagina"><span class="sr-only">Página</span><input type="number" min="1" max="${PAGINAS}" value="${n}" inputmode="numeric" id="irPagina"> <span>de ${PAGINAS}</span></label>
    <a class="boton-icono" href="#/informe/${n + 1}" aria-label="Página siguiente" ${n === PAGINAS ? 'aria-disabled="true" tabindex="-1"' : ''}>${icono('der')}</a>
    <label class="campo seccion"><span class="sr-only">Ir a la sección</span>
      <select id="irSeccion"><option value="">Ir a una sección…</option>${SECCIONES.map((x) => `<option value="${x.pagina}" ${x === s ? 'selected' : ''}>${esc(x.titulo)} (${x.pagina})</option>`).join('')}</select>
    </label>
  </div>
  <figure class="hoja-papel"><img src="${imagenPagina(n)}" alt="Página ${n} del informe${s ? `, sección ${esc(s.titulo)}` : ''}" width="1100" height="1556"></figure>
  <p class="tenue">Usá las flechas del teclado para pasar de página. <a href="${imagenPagina(n)}" target="_blank" rel="noopener">Abrir la imagen en grande</a>.</p>`;
  if (n < PAGINAS) new Image().src = imagenPagina(n + 1);
  $('#irPagina').addEventListener('change', (e) => { location.hash = `#/informe/${acotar(parseInt(e.target.value, 10), PAGINAS)}`; });
  $('#irSeccion').addEventListener('change', (e) => { if (e.target.value) location.hash = `#/informe/${e.target.value}`; });
  return flechas((d) => { const m = n + d; if (m >= 1 && m <= PAGINAS) location.hash = `#/informe/${m}`; });
}

// ---------- Diapositivas ----------
export function vistaDiapositivas(main, [nUrl]) {
  if (!nUrl) {
    main.innerHTML = `
    <nav class="miga" aria-label="Ruta"><a href="#/archivos">Archivos</a></nav>
    <h1>Diapositivas</h1>
    <p class="intro">Las marcadas tienen cifras que no coinciden con la planilla final. <a href="#/discrepancias">Ver el detalle</a>.</p>
    <ol class="miniaturas">
      ${Array.from({ length: DIAPOSITIVAS }, (_, i) => i + 1).map((n) => {
        const d = discrepanciasDe(n).length;
        return `<li><a href="#/diapositivas/${n}"><img src="${imagenDiapo(n)}" alt="" loading="lazy" width="1600" height="900"><span>${n}. ${esc(GUION[n - 1].titulo)}${d ? `<span class="etiqueta grave">${icono('ojo')}${d} ${d === 1 ? 'diferencia' : 'diferencias'}</span>` : ''}</span></a></li>`;
      }).join('')}
    </ol>`;
    return;
  }
  const n = acotar(parseInt(nUrl, 10), DIAPOSITIVAS);
  const g = GUION[n - 1];
  const ds = discrepanciasDe(n);
  main.innerHTML = `
  <nav class="miga" aria-label="Ruta"><a href="#/diapositivas">Diapositivas</a></nav>
  <h1 class="h-compacto">${n}. ${esc(g.titulo)}</h1>
  <div class="visor-barra">
    <a class="boton-icono" href="#/diapositivas/${n - 1}" aria-label="Diapositiva anterior" ${n === 1 ? 'aria-disabled="true" tabindex="-1"' : ''}>${icono('izq')}</a>
    <span class="cifra">${n} de ${DIAPOSITIVAS}</span>
    <a class="boton-icono" href="#/diapositivas/${n + 1}" aria-label="Diapositiva siguiente" ${n === DIAPOSITIVAS ? 'aria-disabled="true" tabindex="-1"' : ''}>${icono('der')}</a>
    <a class="boton secundario" href="#/presentar/diapositivas/${n}">${icono('presentar')}Ensayar desde acá</a>
  </div>
  <figure class="diapo"><img src="${imagenDiapo(n)}" alt="Diapositiva ${n}: ${esc(g.titulo)}" width="1600" height="900"></figure>
  ${ds.map((d) => `<aside class="ojo"><strong>${esc(d.dato)}: la diapositiva dice ${esc(d.diapositiva)}</strong><p>La planilla dice ${esc(d.planilla)}. ${esc(d.decir)}</p>${refs(d.refs)}</aside>`).join('')}
  <section class="decir"><h2>Qué decir</h2><ul>${g.decir.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>${refs(g.refs)}</section>`;
  if (n < DIAPOSITIVAS) new Image().src = imagenDiapo(n + 1);
  return flechas((d) => { const m = n + d; if (m >= 1 && m <= DIAPOSITIVAS) location.hash = `#/diapositivas/${m}`; });
}

// Flechas izquierda/derecha para pasar de página o de diapositiva (no mientras se escribe)
export function flechas(mover) {
  const f = (e) => {
    if (e.target.closest('input, textarea, select') || e.altKey || e.ctrlKey || e.metaKey) return;
    if (e.key === 'ArrowRight' || e.key === 'PageDown') { e.preventDefault(); mover(1); }
    if (e.key === 'ArrowLeft' || e.key === 'PageUp') { e.preventDefault(); mover(-1); }
  };
  addEventListener('keydown', f);
  return () => removeEventListener('keydown', f);
}
