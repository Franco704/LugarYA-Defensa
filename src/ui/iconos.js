// Íconos de trazo (24×24, currentColor). Siempre acompañan a un texto o llevan aria-label en el botón.
const P = {
  inicio: '<path d="M3 11l9-7 9 7"/><path d="M5 10v10h14V10"/><path d="M10 20v-6h4v6"/>',
  estudiar: '<path d="M4 5a2 2 0 012-2h13v16H6a2 2 0 00-2 2z"/><path d="M4 21V5"/><path d="M9 7h6"/>',
  defensa: '<rect x="7" y="2" width="10" height="11" rx="5"/><path d="M12 7.5l2-2"/><path d="M12 13v8"/><path d="M8 21h8"/>',
  archivos: '<path d="M3 6a2 2 0 012-2h4l2 2h8a2 2 0 012 2v10a2 2 0 01-2 2H5a2 2 0 01-2-2z"/>',
  presentar: '<rect x="3" y="4" width="18" height="12" rx="1.5"/><path d="M12 16v4"/><path d="M8 20h8"/><path d="M10 8l4 2-4 2z"/>',
  planilla: '<rect x="3" y="4" width="18" height="16" rx="1.5"/><path d="M3 9h18M3 14h18M9 4v16"/>',
  informe: '<path d="M6 2h9l5 5v15H6z"/><path d="M14 2v6h6"/><path d="M9 13h8M9 17h6"/>',
  diapo: '<rect x="3" y="5" width="18" height="12" rx="1.5"/><path d="M7 21l5-4 5 4"/>',
  libro: '<path d="M2 5c3-1.5 6-1.5 10 0 4-1.5 7-1.5 10 0v14c-3-1.5-6-1.5-10 0-4-1.5-7-1.5-10 0z"/><path d="M12 5v14"/>',
  izq: '<path d="M15 5l-7 7 7 7"/>',
  der: '<path d="M9 5l7 7-7 7"/>',
  sol: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
  luna: '<path d="M20 14.5A8 8 0 019.5 4 8 8 0 1020 14.5z"/>',
  completa: '<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>',
  ojo: '<path d="M12 3l10 18H2z"/><path d="M12 10v5M12 18v.5"/>',
  bien: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
  medio: '<path d="M5 12h14"/>',
  mal: '<path d="M6 6l12 12M18 6L6 18"/>',
  pausa: '<path d="M9 5v14M15 5v14"/>',
  play: '<path d="M7 4l13 8-13 8z"/>',
};
export const icono = (n) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${P[n]}</svg>`;
