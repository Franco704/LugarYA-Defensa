// Inicio: la respuesta a la pregunta de la defensa (¿se acepta?) dibujada como una fila de plazas,
// una por año, con el flujo neto de cada una. Después, el orden recomendado para prepararse.
import { icono } from '../ui/iconos.js';
import { PREGUNTAS } from '../defensa/preguntas.js';
import { calificaciones } from '../defensa/progreso.js';
import { DISCREPANCIAS } from '../proyecto/discrepancias.js';

// Flujo neto (FF fila 81), en millones de pesos constantes
const FLUJO = [-455.6, 1.6, 208.9, 515.3, 778.2, 1528.4];
const fmt = (v) => v.toLocaleString('es-AR', { minimumFractionDigits: 1, maximumFractionDigits: 1 });

function plazas() {
  const max = Math.max(...FLUJO.map(Math.abs));
  return `<ol class="plazas" aria-label="Flujo neto por año, en millones de pesos">
    ${FLUJO.map((v, i) => `<li class="plaza ${v < 0 ? 'negativa' : ''}" style="--alto:${Math.max(2, (Math.abs(v) / max) * 100).toFixed(1)}">
      <span class="plaza-año">Año ${i}</span>
      <span class="plaza-barra" aria-hidden="true"></span>
      <span class="plaza-valor cifra">${v < 0 ? '−' : ''}${fmt(Math.abs(v))}</span>
    </li>`).join('')}
  </ol>`;
}

export function vistaInicio(main) {
  const c = calificaciones();
  const practicadas = Object.keys(c).length;
  const sabidas = Object.values(c).filter((x) => x === 'bien').length;
  main.innerHTML = `
  <section class="portada">
    <h1>¿Se acepta LugarYa? Sí.</h1>
    <p class="portada-veredicto">Con la tasa del 20 % que fijó la cátedra, el proyecto devuelve los <strong>$455,6 millones</strong> que ponen los socios, les paga ese 20 % anual y deja además <strong>$978,4 millones</strong> de hoy: ese es el VAN. La tasa a la que el VAN se haría cero, la TIR, es <strong>61,6 %</strong>.</p>
    ${plazas()}
    <p class="portada-pie">Flujo neto de cada año en millones de pesos constantes. Planilla, hoja FF, fila 81.</p>
  </section>

  <section class="camino" aria-labelledby="camino-t">
    <h2 id="camino-t">Cómo prepararse</h2>
    <ol class="camino-lista">
      <li><a href="#/estudiar"><span class="camino-n cifra">1</span><span><b>Entender el proyecto</b>Los 10 pasos del informe valor por valor, y qué significan el VAN, la TIR y los demás indicadores.</span>${icono('estudiar')}</a></li>
      <li><a href="#/defensa"><span class="camino-n cifra">2</span><span><b>Practicar la defensa</b>${PREGUNTAS.length} preguntas en tres niveles, con reloj y respuesta modelo.${practicadas ? ` Ya practicaste ${practicadas}; sabías ${sabidas}.` : ''}</span>${icono('defensa')}</a></li>
      <li><a href="#/presentar"><span class="camino-n cifra">3</span><span><b>Ensayar la presentación</b>Con las diapositivas, la planilla o el informe de fondo, y qué decir en cada paso.</span>${icono('presentar')}</a></li>
    </ol>
  </section>

  <aside class="ojo">
    <strong>La presentación tiene cifras viejas</strong>
    <p>Encontramos ${DISCREPANCIAS.length} diferencias entre el PowerPoint y la planilla final; la más visible: la diapositiva 14 dice TIR 53,9 % y la planilla, 61,6 %. <a href="#/discrepancias">Ver todas y qué decir si las marcan</a>.</p>
  </aside>`;
}
