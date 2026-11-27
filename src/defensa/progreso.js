// Autoevaluación de cada pregunta ('bien' | 'medio' | 'mal'), guardada en el navegador de cada persona.
import { almacen } from '../nucleo/almacen.js';

const CLAVE = 'ly-calificaciones';
export const calificaciones = () => almacen.leer(CLAVE, {});
export function calificar(id, nota) {
  const c = calificaciones();
  c[id] = nota;
  almacen.guardar(CLAVE, c);
}
export const borrarCalificaciones = () => almacen.guardar(CLAVE, {});
