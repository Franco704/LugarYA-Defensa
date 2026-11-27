// Diferencias entre la presentación (TFI - Economía.pptx) y la planilla final (LugarYa_Excel_Final_Entrega_2026.xlsx).
// El informe Word final coincide con la planilla. Fuente de verdad: la planilla.
// Cada una: diapositiva, qué dice la diapo, qué dice la planilla, celda que lo respalda y qué decir si lo preguntan.
export const DISCREPANCIAS = [
  { id: 'tir', diapo: 14, grave: true, dato: 'TIR', diapositiva: '53,9 %', planilla: '61,6 %', refs: ['FF!B89', 'p71'],
    decir: 'La TIR es 61,6 %. La misma diapositiva lo dice abajo («recién con 61,6 % llega a cero»); el 53,9 % del recuadro y del título del gráfico quedó de una versión anterior.' },
  { id: 'bc', diapo: 14, grave: true, dato: 'Relación beneficio/costo', diapositiva: '1,37', planilla: '1,43', refs: ['B-C!B23', 'p70'],
    decir: 'B/C = VA beneficios / VA costos = 3.238,7 / 2.260,3 = 1,43.' },
  { id: 'recupero-desc', diapo: 14, grave: true, dato: 'Recupero descontado', diapositiva: '3 años y 5 meses', planilla: '3,03 años (3 años y unos 11 días)', refs: ['FF!C87', 'p71'],
    decir: 'El acumulado descontado pasa a positivo en el año 4: 3 + 11,07 / 375,27 = 3,03 años.' },
  { id: 'cf', diapo: 10, grave: false, dato: 'Costos fijos anuales', diapositiva: '$175,7 M (oficina 13,4; servicios 5,4; «mant. de notebooks» 0,6)', planilla: '$177,8 M (RRHH 150,3; oficina 14,7; servicios 6,7; publicidad 6,0)', refs: ['CF y CV!D29', 'FF!C47'],
    decir: 'Los costos fijos son $177,75 M por año: personal 150,34, oficina 14,69, servicios 6,73 (nube, Apple y estudio contable) y publicidad 6,0. El mantenimiento de notebooks ya no está como costo.' },
  { id: 'cv', diapo: 10, grave: false, dato: 'Costos variables por año', diapositiva: '14,7 / 27,1 / 41,8 / 54,3 / 65,6', planilla: '16,0 / 29,6 / 45,7 / 59,2 / 71,6', refs: ['CF y CV!C40', 'FF!C53'],
    decir: 'Costos variables = Mercado Pago (1,49 % de los ingresos) + reposición de sensores (5 % del costo instalado acumulado): 16,04 M en el año 1 y 71,57 M en el año 5. Los números del gráfico se parecen a Ingresos Brutos, no a los costos variables.' },
  { id: 'amort', diapo: 16, grave: false, dato: 'Amortizaciones', diapositiva: '$256,5 M por año, del año 1 al 5', planilla: 'Varían cada año: 72,9 / 106,9 / 147,0 / 179,8 / 210,7 (fijos + intangibles)', refs: ['FF!C69', 'Amortizaciones!E20'],
    decir: 'La amortización no es constante: crece porque cada año se instalan sensores nuevos. Año 1: 43,6 de activos fijos + 29,3 de intangibles = 72,9 M.' },
  { id: 'vr', diapo: 16, grave: true, dato: 'Valor residual en el año 5', diapositiva: '$428,3 M', planilla: '$339,0 M', refs: ['FF!G77', 'Amortizaciones!J20'],
    decir: 'El valor residual es el valor de libro al final del año 5: $339,0 M, casi todo de los sensores instalados en los años 1 a 4.' },
  { id: 'ct', diapo: 16, grave: false, dato: 'Capital de trabajo del año 0 y su recupero', diapositiva: '$95,2 M y $30,2 M', planilla: '$96,9 M y $31,2 M', refs: ['FF!B79', 'FF!G80'],
    decir: 'CT inicial = 6 meses de los costos del año 1 = (177,75 + 16,04) / 2 = 96,9 M. Se recupera el 25 % de todo el CT invertido (124,7 M): 31,2 M.' },
  { id: 'escalas', diapo: 18, grave: true, dato: 'Alternativas de tamaño', diapositiva: 'Reducida VAN 141,1 / aportes 478,2 · Base VAN 882,4 / aportes 539,2 · Ampliada VAN 1.584,2 / aportes 666,2', planilla: 'Reducida VAN 181,0 / aportes 441,9 · Base VAN 978,4 / aportes 455,6 · Ampliada VAN 1.733,5 / aportes 550,5', refs: ['Sensibilidad!E66', 'Sensibilidad!E67', 'Sensibilidad!E68', 'p41'],
    decir: 'La base es la del proyecto: VAN 978,4 y aportes 455,6, los mismos números de las diapositivas 13 y 20. La ampliada exige $94,9 M más de aportes (550,5 − 455,6), no 127,1.' },
  { id: 'cheque', diapo: 19, grave: false, dato: 'Impuesto al cheque, año 1', diapositiva: '$5,7 M', planilla: '$4,7 M', refs: ['Impuestos!C20'],
    decir: '0,6 % de los ingresos (2,53 M) + 0,6 % de los pagos (2,17 M) = 4,70 M.' },
  { id: 'ganancias', diapo: 19, grave: false, dato: 'Impuesto a las Ganancias', diapositiva: 'Año 1 $29,4 M · año 5 $381,3 M', planilla: 'Año 1 $31,6 M · año 5 $393,1 M (a pagar, después del crédito del impuesto al cheque)', refs: ['Impuestos!C30', 'Impuestos!G30'],
    decir: 'Ganancias a pagar: 31,6 M en el año 1 y 393,1 M en el año 5. Determinado según escala: 33,9 y 397,3; la diferencia es el 33 % del impuesto al cheque tomado a cuenta.' },
  { id: 'plazas', diapo: 6, grave: false, dato: 'Rótulo del 158', diapositiva: '«158 Plazas promedio por playa»', planilla: '158 playas en la zona (Q0); 60 plazas promedio por playa', refs: ['Demanda!B4', 'Demanda!B6'],
    decir: '158 son las playas contadas dentro de las cuatro avenidas; las plazas promedio son 60.' },
  { id: 'texto', diapo: 2, grave: false, dato: 'Títulos cortados', diapositiva: '«Conductore/s», «Playa/s» y «El problema» encimado (diapo 2); «Mercad/o» (diapo 6)', planilla: '—', refs: [],
    decir: 'Revisar en PowerPoint: con las fuentes de Canva las cajas de texto son angostas y la última letra baja de renglón.' },
];

export const discrepanciasDe = (n) => DISCREPANCIAS.filter((d) => d.diapo === n);
