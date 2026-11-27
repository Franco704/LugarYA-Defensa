// Parquímetro: el reloj de la defensa. La franja amarilla es el tiempo que queda; la aguja baja hacia la izquierda
// y, al vencer, sube la bandera roja como en los parquímetros de la calle. El tiempo también se muestra en cifras
// (no se depende del dibujo) y los lectores de pantalla solo escuchan los avisos importantes, no cada segundo.
import { $ } from '../nucleo/dom.js';

const R = 52, CX = 100, CY = 112;
const LARGO = Math.PI * R; // semicircunferencia

export function parquimetro(contenedor, { segundos, alVencer }) {
  contenedor.innerHTML = `
  <div class="parquimetro" data-estado="corriendo">
    <svg viewBox="0 0 200 230" aria-hidden="true" focusable="false">
      <rect class="pq-poste" x="90" y="196" width="20" height="34" />
      <path class="pq-cuerpo" d="M22 112 A78 78 0 0 1 178 112 V186 a12 12 0 0 1 -12 12 H34 a12 12 0 0 1 -12 -12 Z" />
      <path class="pq-vidrio" d="M38 112 A62 62 0 0 1 162 112 Z" />
      <path class="pq-escala" d="M${CX - R} ${CY} A${R} ${R} 0 0 1 ${CX + R} ${CY}" />
      <path class="pq-resta" d="M${CX - R} ${CY} A${R} ${R} 0 0 1 ${CX + R} ${CY}" stroke-dasharray="${LARGO}" stroke-dashoffset="0" />
      <g class="pq-bandera"><rect x="60" y="64" width="80" height="34" rx="3" /><text x="100" y="87">Vencido</text></g>
      <line class="pq-aguja" x1="${CX}" y1="${CY}" x2="${CX + R - 8}" y2="${CY}" />
      <circle class="pq-eje" cx="${CX}" cy="${CY}" r="6" />
      <rect class="pq-ranura" x="88" y="174" width="24" height="5" rx="2.5" />
    </svg>
    <p class="pq-cifra cifra" role="timer" aria-label="Tiempo restante"><span data-tiempo></span></p>
    <p class="sr-only" aria-live="assertive" data-aviso></p>
  </div>`;
  const raiz = $('.parquimetro', contenedor);
  const resta = $('.pq-resta', raiz), aguja = $('.pq-aguja', raiz), cifra = $('[data-tiempo]', raiz), aviso = $('[data-aviso]', raiz);

  let total = segundos * 1000, usado = 0, desde = performance.now(), pausado = false, vencido = false, avisado = false;
  const restante = () => Math.max(0, total - usado - (pausado ? 0 : performance.now() - desde));

  function pintar() {
    const ms = restante();
    const f = ms / total;
    resta.setAttribute('stroke-dashoffset', String(LARGO * (1 - f)));
    aguja.style.transform = `rotate(${-180 * (1 - f)}deg)`; // a la derecha con el tiempo lleno, a la izquierda al vencer
    const s = Math.ceil(ms / 1000);
    cifra.textContent = `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
    raiz.dataset.poco = f <= 0.2 ? 'si' : 'no';
    if (!avisado && f <= 0.2 && ms > 0) { avisado = true; aviso.textContent = `Quedan ${s} segundos.`; }
    if (ms === 0 && !vencido) {
      vencido = true;
      raiz.dataset.estado = 'vencido';
      aviso.textContent = 'Se terminó el tiempo.';
      clearInterval(intervalo);
      alVencer?.();
    }
  }
  const intervalo = setInterval(pintar, 200);
  pintar();

  return {
    pausar() { if (pausado || vencido) return; usado += performance.now() - desde; pausado = true; raiz.dataset.estado = 'pausado'; },
    seguir() { if (!pausado || vencido) return; desde = performance.now(); pausado = false; raiz.dataset.estado = 'corriendo'; },
    get pausado() { return pausado; },
    sumar(s) { if (vencido) return; total += s * 1000; avisado = false; pintar(); },
    // Detiene el reloj sin vencerlo (la persona tocó «Terminé»): devuelve los segundos usados
    detener() { clearInterval(intervalo); const u = (total - restante()) / 1000; raiz.dataset.estado = vencido ? 'vencido' : 'detenido'; return Math.round(u); },
  };
}
