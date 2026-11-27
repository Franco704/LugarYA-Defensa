// Armazón: navegación (dock en móvil, barra en escritorio), tema claro/oscuro y cuenta regresiva a la defensa.
import { $ } from '../nucleo/dom.js';
import { icono } from './iconos.js';

export const SECCIONES = [
  ['', 'Inicio', 'inicio'],
  ['estudiar', 'Estudiar', 'estudiar'],
  ['defensa', 'Defensa', 'defensa'],
  ['archivos', 'Archivos', 'archivos'],
  ['presentar', 'Presentar', 'presentar'],
];
// A qué sección del menú pertenece cada ruta (las subpáginas marcan a su sección madre)
const MADRE = { recorrido: 'estudiar', indicadores: 'estudiar', discrepancias: 'estudiar', banco: 'defensa', planilla: 'archivos', informe: 'archivos', diapositivas: 'archivos' };
export const DEFENSA = new Date(2026, 11, 3); // 3 de diciembre de 2026

export function montarArmazon() {
  $('#navegacion').innerHTML = SECCIONES.map(([r, t, i]) => `<a href="#/${r}" data-seccion="${r}">${icono(i)}<span>${t}</span></a>`).join('');
  const boton = $('#botonTema');
  const pintarTema = () => {
    const oscuro = document.documentElement.dataset.theme ? document.documentElement.dataset.theme === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches;
    boton.innerHTML = icono(oscuro ? 'sol' : 'luna');
    boton.setAttribute('aria-label', oscuro ? 'Usar tema claro' : 'Usar tema oscuro');
    return oscuro;
  };
  boton.addEventListener('click', () => {
    const t = pintarTema() ? 'light' : 'dark';
    document.documentElement.dataset.theme = t;
    try { localStorage.setItem('ly-tema', t); } catch {}
    pintarTema();
  });
  pintarTema();
  $('#cuentaRegresiva').innerHTML = textoCuenta();
}

export function diasParaLaDefensa(hoy = new Date()) {
  const h = new Date(hoy.getFullYear(), hoy.getMonth(), hoy.getDate());
  return Math.round((DEFENSA - h) / 864e5);
}
function textoCuenta() {
  const d = diasParaLaDefensa();
  if (d > 1) return `<b>${d} días</b>para la defensa`;
  if (d === 1) return '<b>Mañana</b>es la defensa';
  if (d === 0) return '<b>Hoy</b>es la defensa';
  return '';
}

export function marcarSeccion(raiz) {
  const actual = MADRE[raiz] ?? raiz;
  document.querySelectorAll('#navegacion a').forEach((a) => {
    if (a.dataset.seccion === actual) a.setAttribute('aria-current', 'page');
    else a.removeAttribute('aria-current');
  });
}
