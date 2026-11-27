// Raíz de composición: armazón, rutas por hash (GitHub Pages no reescribe rutas) y vistas.
import { $ } from './nucleo/dom.js';
import { rutaActual } from './nucleo/router.js';
import { montarArmazon, marcarSeccion } from './ui/armazon.js';
import { vistaInicio } from './vistas/inicio.js';
import { vistaEstudiar, vistaPaso, vistaIndicador, vistaDiscrepancias } from './vistas/estudiar.js';
import { vistaDefensa, vistaBanco } from './vistas/defensa.js';
import { vistaArchivos, vistaPlanilla, vistaInforme, vistaDiapositivas } from './vistas/archivos.js';
import { vistaPresentar } from './vistas/presentar.js';

const main = $('#principal');
montarArmazon();

const VISTAS = {
  '': vistaInicio, estudiar: vistaEstudiar, recorrido: vistaPaso, indicadores: vistaIndicador, discrepancias: vistaDiscrepancias,
  defensa: vistaDefensa, banco: vistaBanco,
  archivos: vistaArchivos, planilla: vistaPlanilla, informe: vistaInforme, diapositivas: vistaDiapositivas,
  presentar: vistaPresentar,
};

const VISORES = new Set([vistaPlanilla, vistaInforme, vistaDiapositivas, vistaPresentar]);
let limpiar = null; // las vistas con reloj o teclado devuelven cómo apagarse
let anterior = null;
function resolver() {
  const [raiz, ...resto] = rutaActual().split('/');
  const vista = VISTAS[raiz] ?? vistaInicio;
  const mismaVista = vista === anterior && VISORES.has(vista);
  limpiar?.(); limpiar = null;
  document.body.dataset.vista = raiz || 'inicio';
  limpiar = vista(main, resto) || null;
  marcarSeccion(raiz);
  // Dentro de un mismo visor (informe 70 → 71, otra celda) no se salta arriba ni se mueve el foco
  if (!mismaVista) { scrollTo(0, 0); main.focus({ preventScroll: true }); }
  anterior = vista;
}
addEventListener('hashchange', resolver);
resolver();
