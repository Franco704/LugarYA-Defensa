// Simulador de defensa: se elige nivel, tema y cantidad; cada pregunta corre con el parquímetro.
// Al tocar «Terminé» o al vencer el tiempo aparece la respuesta modelo con dónde está en los archivos,
// y la persona se autoevalúa. Las notas son opcionales: la defensa es oral.
import { $, esc, norm, shuffle } from '../nucleo/dom.js';
import { almacen } from '../nucleo/almacen.js';
import { icono } from '../ui/iconos.js';
import { refs, texto } from '../ui/referencias.js';
import { parquimetro } from '../ui/parquimetro.js';
import { PREGUNTAS, NIVELES, TEMAS, TEMAS_PROFESOR } from '../defensa/preguntas.js';
import { calificaciones, calificar, borrarCalificaciones } from '../defensa/progreso.js';

const NOTA = { bien: ['La sabía', 'bien'], medio: ['A medias', 'medio'], mal: ['No la sabía', 'mal'] };
const nivelDe = (n) => NIVELES.find((x) => x.n === n);
const PREFERENCIAS = 'ly-defensa';

// ---------- Configuración ----------
export function vistaDefensa(main, [temaInicial]) {
  const pref = almacen.leer(PREFERENCIAS, { nivel: '1', tema: 'todos', cantidad: '10', falladas: false });
  if (temaInicial && TEMAS[temaInicial]) Object.assign(pref, { tema: temaInicial, nivel: 'todos' });
  const c = calificaciones();
  const falladas = Object.values(c).filter((x) => x !== 'bien').length;
  const radio = (name, value, label, actual) => `<label><input type="radio" name="${name}" value="${value}" ${String(actual) === String(value) ? 'checked' : ''}><span>${label}</span></label>`;

  main.innerHTML = `
  <h1>Practicar la defensa</h1>
  <p class="intro">Respondé en voz alta, como frente al tribunal. Cuando termines, o cuando venza el parquímetro, aparece la respuesta modelo con la hoja, la celda o la página donde se ve. Después marcás si la sabías.</p>
  <form class="config" id="config">
    <fieldset class="segmentos"><legend>Nivel</legend>
      ${NIVELES.map((n) => radio('nivel', n.n, `${n.nombre} <small>${n.segundos / 60} min</small>`, pref.nivel)).join('')}
      ${radio('nivel', 'todos', 'Mezclado', pref.nivel)}
    </fieldset>
    <p class="config-ayuda tenue" id="ayudaNivel"></p>
    <label class="campo"><span>Tema</span>
      <select name="tema">
        <option value="todos">Todos los temas</option>
        <option value="profesor" ${pref.tema === 'profesor' ? 'selected' : ''}>Lo que anticipó el profesor: VAN, TIR, Td, amortizaciones e inversiones (${PREGUNTAS.filter((q) => TEMAS_PROFESOR.includes(q.tema)).length})</option>
        ${Object.entries(TEMAS).map(([k, v]) => `<option value="${k}" ${pref.tema === k ? 'selected' : ''}>${esc(v)} (${PREGUNTAS.filter((q) => q.tema === k).length})</option>`).join('')}
      </select>
    </label>
    <fieldset class="segmentos"><legend>Cantidad</legend>
      ${['5', '10', '20', 'todas'].map((n) => radio('cantidad', n, n === 'todas' ? 'Todas' : n, pref.cantidad)).join('')}
    </fieldset>
    <label class="casilla"><input type="checkbox" name="falladas" ${pref.falladas ? 'checked' : ''} ${falladas ? '' : 'disabled'}><span>Solo las que marqué «a medias» o «no la sabía» ${falladas ? `(${falladas})` : '(todavía ninguna)'}</span></label>
    <p class="config-error" id="configError" role="alert"></p>
    <p class="acciones"><button class="boton" type="submit">${icono('play')}Empezar</button><a class="boton fantasma" href="#/banco">Ver todas con sus respuestas</a></p>
  </form>`;

  const form = $('#config');
  const ayuda = () => {
    const n = form.nivel.value;
    $('#ayudaNivel').textContent = n === 'todos' ? 'Cada pregunta usa el tiempo de su nivel.' : nivelDe(+n).detalle;
  };
  form.addEventListener('change', ayuda);
  ayuda();
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const p = { nivel: form.nivel.value, tema: form.tema.value, cantidad: form.cantidad.value, falladas: form.falladas.checked };
    almacen.guardar(PREFERENCIAS, p);
    const cal = calificaciones();
    let lista = PREGUNTAS.filter((q) => (p.nivel === 'todos' || q.nivel === +p.nivel) && (p.tema === 'todos' || q.tema === p.tema || (p.tema === 'profesor' && TEMAS_PROFESOR.includes(q.tema))) && (!p.falladas || (cal[q.id] && cal[q.id] !== 'bien')));
    if (!lista.length) {
      $('#configError').textContent = 'No hay preguntas con esa combinación. Probá con «Mezclado» o con «Todos los temas».';
      return;
    }
    lista = shuffle(lista);
    if (p.nivel === 'todos') lista.sort((a, b) => a.nivel - b.nivel); // de lo fácil a lo difícil, como en una defensa
    if (p.cantidad !== 'todas') lista = lista.slice(0, +p.cantidad);
    sesion(main, lista);
  });
  return () => { apagar?.(); apagar = null; };
}

// Volver a la configuración sin depender del hash (puede que ya sea #/defensa y no dispare hashchange)
function volver(main) {
  apagar?.(); apagar = null;
  document.body.dataset.vista = 'defensa';
  vistaDefensa(main, []);
  scrollTo(0, 0);
}

// ---------- Sesión ----------
let apagar = null;
function sesion(main, lista) {
  const resultados = [];
  let i = 0;
  document.body.dataset.vista = 'sesion';

  function pregunta() {
    apagar?.();
    const q = lista[i];
    const nivel = nivelDe(q.nivel);
    main.innerHTML = `
    <div class="sesion">
      <header class="sesion-cab">
        <p><span class="cifra">${i + 1}</span> de ${lista.length}</p>
        <progress max="${lista.length}" value="${i}" aria-label="Avance de la práctica"></progress>
        <button class="boton fantasma" type="button" data-salir>Salir</button>
      </header>
      <div class="sesion-cuerpo">
        <div class="sesion-pregunta">
          <p class="etiquetas"><span class="etiqueta nivel-${q.nivel}">${nivel.nombre}</span><span class="etiqueta">${esc(TEMAS[q.tema])}</span></p>
          <h1 class="pregunta" tabindex="-1">${esc(q.p)}</h1>
        </div>
        <div class="sesion-reloj">
          <div data-reloj></div>
          <div class="reloj-botones">
            <button class="boton" type="button" data-terminar>${icono('bien')}Terminé</button>
            <button class="boton fantasma" type="button" data-pausa>${icono('pausa')}Pausar</button>
            <button class="boton fantasma" type="button" data-mas>+30 s</button>
          </div>
          <p class="atajos tenue">Teclado: Enter termina, P pausa.</p>
        </div>
        <label class="campo notas"><span>Tus ideas (opcional)</span><textarea rows="3" placeholder="Palabras clave de lo que dirías: VAN, Td del 20 %…" data-notas></textarea></label>
      </div>
      <section class="respuesta" data-respuesta hidden aria-labelledby="resp-t"></section>
    </div>`;
    $('.pregunta', main).focus();
    const reloj = parquimetro($('[data-reloj]', main), { segundos: nivel.segundos, alVencer: () => mostrar(true) });
    const btnPausa = $('[data-pausa]', main);
    btnPausa.onclick = () => {
      if (reloj.pausado) { reloj.seguir(); btnPausa.innerHTML = `${icono('pausa')}Pausar`; }
      else { reloj.pausar(); btnPausa.innerHTML = `${icono('play')}Seguir`; }
    };
    $('[data-mas]', main).onclick = () => reloj.sumar(30);
    $('[data-terminar]', main).onclick = () => mostrar(false);
    $('[data-salir]', main).onclick = () => { if (!resultados.length || confirm('¿Salir de la práctica? Lo que ya calificaste queda guardado.')) volver(main); };
    const teclado = (e) => {
      if (e.target.closest('textarea, input, select') || (e.key === 'Enter' && e.target.closest('button, a'))) return;
      if (e.key === 'Enter' && !$('[data-respuesta]', main).hidden) return;
      if (e.key === 'Enter') { e.preventDefault(); mostrar(false); }
      if (e.key.toLowerCase() === 'p') btnPausa.click();
      const nota = { 1: 'bien', 2: 'medio', 3: 'mal' }[e.key];
      if (nota) $(`[data-nota="${nota}"]`, main)?.click();
    };
    addEventListener('keydown', teclado);
    apagar = () => { reloj.detener(); removeEventListener('keydown', teclado); };

    let mostrada = false;
    function mostrar(vencido) {
      if (mostrada) return;
      mostrada = true;
      const usados = reloj.detener();
      main.querySelector('.reloj-botones').hidden = true;
      main.querySelector('.atajos').hidden = true;
      const notas = $('[data-notas]', main).value.trim();
      const anterior = calificaciones()[q.id];
      const caja = $('[data-respuesta]', main);
      caja.hidden = false;
      caja.innerHTML = `
        <h2 id="resp-t">${vencido ? 'Se terminó el tiempo. ' : ''}Respuesta modelo</h2>
        <p class="tenue">Usaste ${Math.floor(usados / 60)}:${String(usados % 60).padStart(2, '0')} de ${nivel.segundos / 60}:00.</p>
        <div class="respuesta-texto">${texto(q.r)}</div>
        ${refs(q.refs)}
        ${notas ? `<details class="tus-notas" open><summary>Lo que anotaste</summary><p>${esc(notas)}</p></details>` : ''}
        <fieldset class="calificar"><legend>¿La sabías?</legend>
          ${Object.entries(NOTA).map(([k, [t]], j) => `<button type="button" class="boton fantasma nota-${k}" data-nota="${k}" aria-pressed="${anterior === k}">${icono(k)}${t}<kbd>${j + 1}</kbd></button>`).join('')}
        </fieldset>`;
      caja.querySelectorAll('[data-nota]').forEach((b) => b.addEventListener('click', () => {
        calificar(q.id, b.dataset.nota);
        resultados.push({ q, nota: b.dataset.nota });
        i++;
        if (i < lista.length) pregunta(); else resumen();
      }));
      caja.querySelector('h2').setAttribute('tabindex', '-1');
      caja.querySelector('h2').focus();
    }
  }

  function resumen() {
    apagar?.(); apagar = null;
    const cuenta = (n) => resultados.filter((r) => r.nota === n).length;
    const repasar = resultados.filter((r) => r.nota !== 'bien').map((r) => r.q);
    main.innerHTML = `
    <h1>Práctica terminada</h1>
    <ul class="resumen-notas">
      ${Object.entries(NOTA).map(([k, [t]]) => `<li class="nota-${k}">${icono(k)}<span class="cifra">${cuenta(k)}</span>${t}</li>`).join('')}
    </ul>
    <ol class="resumen-lista">
      ${resultados.map((r) => `<li><span class="etiqueta nota-${r.nota}">${icono(r.nota)}${NOTA[r.nota][0]}</span><details><summary>${esc(r.q.p)}</summary><div class="respuesta-texto">${texto(r.q.r)}</div>${refs(r.q.refs)}</details></li>`).join('')}
    </ol>
    <p class="acciones">
      ${repasar.length ? `<button class="boton" type="button" data-repasar>Repasar las ${repasar.length} que no salieron</button>` : ''}
      <button class="boton fantasma" type="button" data-otra>Otra práctica</button>
    </p>`;
    $('[data-otra]', main).addEventListener('click', () => volver(main));
    $('[data-repasar]', main)?.addEventListener('click', () => sesion(main, shuffle(repasar)));
  }

  pregunta();
}

// ---------- Banco completo ----------
export function vistaBanco(main) {
  apagar?.(); apagar = null;
  const c = calificaciones();
  main.innerHTML = `
  <nav class="miga" aria-label="Ruta"><a href="#/defensa">Defensa</a></nav>
  <h1>Todas las preguntas</h1>
  <p class="intro">Para repasar leyendo. Tocá una pregunta para ver la respuesta modelo.</p>
  <div class="filtros">
    <label class="campo"><span>Buscar</span><input type="search" id="buscar" placeholder="TIR, quebranto, valor residual…" autocomplete="off"></label>
    <fieldset class="segmentos" id="filtroNivel"><legend class="sr-only">Nivel</legend>
      <label><input type="radio" name="fn" value="0" checked><span>Todos</span></label>
      ${NIVELES.map((n) => `<label><input type="radio" name="fn" value="${n.n}"><span>${n.nombre}</span></label>`).join('')}
    </fieldset>
  </div>
  <p class="tenue" id="conteo" aria-live="polite"></p>
  <ol class="banco" id="banco"></ol>
  ${Object.keys(c).length ? '<p><button class="boton fantasma" type="button" id="borrar">Borrar mis calificaciones</button></p>' : ''}`;

  const pintar = () => {
    const q = norm($('#buscar').value.trim());
    const n = +main.querySelector('[name=fn]:checked').value;
    const lista = PREGUNTAS.filter((x) => (!n || x.nivel === n) && (!q || norm(`${x.p} ${x.r} ${TEMAS[x.tema]}`).includes(q)));
    $('#conteo').textContent = lista.length ? `${lista.length} preguntas` : '';
    $('#banco').innerHTML = lista.length ? lista.map((x) => `<li><details>
      <summary><span class="etiqueta nivel-${x.nivel}">${nivelDe(x.nivel).nombre}</span>${c[x.id] ? `<span class="etiqueta nota-${c[x.id]}">${icono(c[x.id])}<span class="sr-only">${NOTA[c[x.id]][0]}</span></span>` : ''}<span class="banco-p">${esc(x.p)}</span></summary>
      <div class="respuesta-texto">${texto(x.r)}</div>${refs(x.refs)}
    </details></li>`).join('') : `<li class="vacio">Ninguna pregunta contiene «${esc($('#buscar').value)}». Probá con otra palabra, por ejemplo «VAN».</li>`;
  };
  $('#buscar').addEventListener('input', pintar);
  $('#filtroNivel').addEventListener('change', pintar);
  $('#borrar')?.addEventListener('click', () => {
    if (confirm('¿Borrar todas tus calificaciones? No se puede deshacer.')) { borrarCalificaciones(); vistaBanco(main); }
  });
  pintar();
}
