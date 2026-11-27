// El proyecto paso a paso, en el orden del informe. Cada valor dice de dónde sale y dónde está.
// d = dato externo (con fuente [F#]); c = calculado; x = decisión del proyecto (fondo amarillo en la planilla).
export const CADENA = [
  ['Playas', 'Se cuentan 158 playas en Google Maps (Q0).', 'Playas!C165'],
  ['Demanda', 'Q0 crece 2,87 % por año (flota vehicular) y se toma una porción de mercado: 13 → 58 playas.', 'Demanda!C10'],
  ['Ingresos', 'Cada playa paga $32,4 M por año (30 % de 60 plazas × $150.000 × 12). I = P × Q.', 'Ingresos!B10'],
  ['Sensores / Equipo / CF y CV', 'Costo del kit por playa, sueldos y costos fijos y variables.', 'CF y CV!D29'],
  ['Inversiones / Amortizaciones', 'Lo que se compra cada año y cuánto se amortiza; valor de libro al final.', 'Inversiones!D37'],
  ['Impuestos', 'IIBB, impuesto al cheque y Ganancias con escala y quebrantos.', 'Impuestos!C30'],
  ['FF', 'Flujo de fondos: todo se junta en la fila 81 (flujo neto) y de ahí salen VAN, TIR y recupero.', 'FF!B88'],
  ['Controles', 'Estado de resultados, Fuentes y usos y B-C reproducen el FF y tienen una fila de control que debe dar 0.', 'B-C!B25'],
  ['Sensibilidad', 'Se cambian supuestos y se recalcula todo para ver cuánto se mueve el VAN.', 'Sensibilidad!D9'],
];

export const PASOS = [
  {
    id: 'proyecto', n: 1, titulo: 'El proyecto', pagina: 6,
    resumen: 'LugarYa pone un sensor en cada plaza de una playa de estacionamiento. El playero ve en una tablet el plano de la playa (libre u ocupado, tiempo de cada auto y cobro calculado) y hace la caja diaria; los conductores ven la disponibilidad en una app gratuita, reservan y contratan abonos. LugarYa cobra a la playa una comisión del 30 % de lo que factura.',
    valores: [
      { n: 'Horizonte', v: '5 años', t: 'x', como: 'Años 1 a 5 de operación más el año 0 de inversión (desarrollo y piloto).', refs: ['Enunciado!A2'] },
      { n: 'Moneda', v: 'Pesos constantes de noviembre de 2026', t: 'x', como: 'Sin inflación: por eso la Td del 20 % es una tasa real.', refs: ['Enunciado!A2', 'p70'] },
      { n: 'Forma jurídica', v: 'SAS con oficina alquilada', t: 'x', como: 'No se compra inmueble: terreno e instalaciones valen 0 (FF!B14 y B15).', refs: ['FF!B14', 'p6'] },
      { n: 'Financiamiento', v: 'Fondos propios', t: 'x', como: 'Sin préstamos: el déficit del año 0 lo cubren los socios.', refs: ['Fuentes y usos!B24', 'p68'] },
    ],
  },
  {
    id: 'mercado', n: 2, titulo: 'Mercado y demanda', pagina: 15,
    resumen: 'No hay un registro público de playas, así que el grupo las contó en Google Maps dentro de las cuatro avenidas. La demanda crece con la flota de vehículos (método del indicador principal) y LugarYa capta una porción creciente.',
    valores: [
      { n: 'Demanda total inicial (Q0)', v: '158 playas', t: 'd', como: 'Conteo propio en Google Maps del 21/11/2026 dentro de Sarmiento, Avellaneda, Roca y Mitre [F41]. 73 están en la zona del piloto.', refs: ['Playas!C165', 'Playas!C166', 'p17'] },
      { n: 'Plazas por playa', v: '60', t: 'd', como: 'Relevamiento del grupo: 100 a 250 autos por día, 60 plazas promedio [F30].', refs: ['Demanda!B6'] },
      { n: 'Tasa de crecimiento (i)', v: '2,87 % anual', t: 'c', como: 'Tasa geométrica de la flota nacional: (15.784.385 / 11.245.205)^(1/12) − 1. Tucumán mantiene el 2,5 % de la flota, así que crece al mismo ritmo (Arboleda Vélez, indicador principal con tendencia exponencial).', refs: ['Demanda!B24', 'p17', 'av'] },
      { n: 'Porción de mercado', v: '8 % → 15 % → 22 % → 28 % → 33 %', t: 'x', como: 'Decisión del proyecto: adopción gradual que se controla con el piloto.', refs: ['Demanda!C9'] },
      { n: 'Playas suscriptas', v: '13 · 24 · 37 · 48 · 58', t: 'c', como: 'REDONDEAR(playas totales × porción). Año 1: 158 × 8 % = 12,64 → 13. Año 2: 158 × 1,0287 = 162,5 × 15 % = 24,4 → 24.', refs: ['Demanda!C10', 'Demanda!D8'] },
      { n: 'Piloto (año 0)', v: '5 playas que no pagan', t: 'x', como: 'Prueban el sistema gratis en el año 0; por eso el ingreso del año 0 es 0.', refs: ['Demanda!B10', 'Ingresos!A18'] },
    ],
  },
  {
    id: 'precio', n: 2.5, titulo: 'Precio e ingresos', pagina: 26,
    resumen: 'El ingreso sigue la indicación de la cátedra: plazas promedio × precio mensual por plaza × comisión (30 %) × meses. Con eso, el precio de venta P es lo que paga una playa por año y la cantidad Q son las playas suscriptas.',
    valores: [
      { n: 'Precio de una cochera por mes', v: '$150.000', t: 'd', como: 'Aviso real de una cochera en El Bajo (6/10/2026) [F12].', refs: ['Ingresos!B4'] },
      { n: 'Comisión de LugarYa', v: '30 %', t: 'd', como: 'Indicación de la cátedra [F32].', refs: ['Ingresos!B7'] },
      { n: 'Precio por plaza por mes', v: '$45.000', t: 'c', como: '$150.000 × 30 %.', refs: ['Ingresos!B8'] },
      { n: 'Precio por playa por mes', v: '$2.700.000', t: 'c', como: '$45.000 × 60 plazas. La playa factura $9 M y LugarYa se queda con $2,7 M.', refs: ['Ingresos!B9'] },
      { n: 'Precio de venta anual (P)', v: '$32.400.000', t: 'c', como: '$2.700.000 × 12 meses. Es FF!B6.', refs: ['Ingresos!B10', 'FF!B6'] },
      { n: 'Ingresos I = P × Q', v: '421,2 · 777,6 · 1.198,8 · 1.555,2 · 1.879,2 M', t: 'c', como: 'Año 1: 13 × 32,4 = 421,2 M. Crecen solo porque crecen las playas: el precio es el mismo los 5 años (pesos constantes).', refs: ['FF!C40', 'Ingresos!C15', 'p66', 'd9'] },
    ],
  },
  {
    id: 'tamano', n: 4, titulo: 'Tamaño', pagina: 38,
    resumen: 'El tamaño se mide en playas suscriptas. Se compararon tres escalas cambiando la porción de mercado y recalculando todo: se eligió la base por equilibrio entre VAN, porción de mercado exigida y aportes.',
    valores: [
      { n: 'Escala reducida (porción × 0,5)', v: 'VAN $181,0 M · TIR 31,3 %', t: 'c', como: '29 playas en el año 5; desaprovecha la estructura fija (5 personas y la oficina). Aportes $441,9 M.', refs: ['Sensibilidad!E66'] },
      { n: 'Escala base (la elegida)', v: 'VAN $978,4 M · TIR 61,6 %', t: 'c', como: '58 playas en el año 5 (33 % del mercado). Aportes $455,6 M.', refs: ['Sensibilidad!E67'] },
      { n: 'Escala ampliada (porción × 1,5)', v: 'VAN $1.733,5 M · TIR 76,6 %', t: 'c', como: 'Da más VAN pero exige captar el 49,5 % del mercado en 5 años y $94,9 M más de aportes.', refs: ['Sensibilidad!E68', 'p41', 'd18'] },
    ],
  },
  {
    id: 'organizacion', n: 5, titulo: 'Organización', pagina: 45,
    resumen: 'Dos etapas: un equipo de desarrollo de 8 personas durante 6 meses (año 0, va a inversión diferida) y un equipo de operación de 5 personas en los años 1 a 5 (costo fijo).',
    valores: [
      { n: 'Etapa 1: desarrollo', v: '8 personas, 6 meses, $133,8 M', t: 'c', como: 'Sueldos brutos $16.182.553 por mes × (1 + 27,16 % de cargas) × 13/12 (aguinaldo) = $22,29 M por mes × 6 meses.', refs: ['Equipo!D17', 'Equipo!D16'] },
      { n: 'Cargas sociales', v: '27,16 %', t: 'd', como: 'Contribuciones MiPyME 18 % [F3] + obra social 6 % [F4] + ART 3,16 % [F5].', refs: ['Equipo!C15', 'CF y CV!D8'] },
      { n: 'Etapa 2: operación (RRHH)', v: '5 personas, $150,3 M por año', t: 'c', como: '$9.094.304 por mes × 13 sueldos × 1,2716 = $150.336.121.', refs: ['CF y CV!D12', 'Equipo!D26', 'p46'] },
      { n: 'Sueldos', v: 'Medianas Sysarmy y Bumeran', t: 'd', como: 'Programadores: Sysarmy 2026.1 [F1]; otros puestos: Bumeran sept. 2026 [F2].', refs: ['Equipo!C6'] },
    ],
  },
  {
    id: 'ingenieria', n: 6, titulo: 'Ingeniería: el sensor', pagina: 48,
    resumen: 'Se compararon tres sensores inalámbricos LoRaWAN por valor actual de costos y con una matriz ponderada. Ganó el geomagnético + radar: no es el más barato, pero se empotra en el piso a cielo abierto y tiene precisión publicada > 99 %.',
    valores: [
      { n: 'Factor de costo importado', v: '1,1204', t: 'c', como: '(1 + 7,57 % de flete y seguro) × (1 + 4,16 % de derechos 0 %, tasa de estadística 3 % y despacho). Flete: 0,8 kg × USD 12,40 = USD 9,92 por sensor.', refs: ['Sensores!B7', 'Sensores!B5', 'Sensores!B6'] },
      { n: 'Sensor puesto en Tucumán', v: '$241.261', t: 'c', como: 'USD 135 × $1.595 (dólar BNA 20/11/2026) × 1,1204.', refs: ['Sensores!C14', 'Sensores!B4'] },
      { n: 'Costo instalado por plaza', v: '$250.426', t: 'c', como: 'Sensor $241.261 + gateway repartido en 60 plazas $5.261 + 20 minutos de técnico $3.904.', refs: ['Sensores!H26', 'Sensores!B45'] },
      { n: 'Kit por playa', v: '$15,27 M', t: 'c', como: '60 plazas × $250.426 + tablet $247.850 (sin IVA).', refs: ['Sensores!B50', 'd11'] },
      { n: 'Matriz ponderada', v: '4,06 · 3,75 · 2,88', t: 'c', como: 'Geomagnético, ultrasónico y láser. Pesos: costo 35 %, precisión 25 %, cielo abierto 20 %, instalación 10 %, autonomía 10 %. Puntaje de costo = 5 × menor VA / VA de la alternativa.', refs: ['Sensores!H36', 'Sensores!C35', 'p50'] },
      { n: 'Reposición anual', v: '5 % del costo instalado', t: 'x', como: 'Roturas y vandalismo: decisión del proyecto.', refs: ['Sensores!B47'] },
    ],
  },
  {
    id: 'inversiones', n: 8, titulo: 'Inversiones', pagina: 60,
    resumen: 'En el año 0 se invierten $453,5 M: la oficina, los kits del piloto y de las playas del año 1, el desarrollo (intangible) y el capital de trabajo. En los años 1 a 4 se compran los kits de las playas que se suman el año siguiente.',
    valores: [
      { n: 'Inversión fija de la oficina', v: '$11,6 M', t: 'c', como: '8 notebooks + 10 escritorios + 10 sillas + router, monitor y celular, todo sin IVA (/ 1,21: es crédito fiscal).', refs: ['Inversiones!D12'] },
      { n: 'Kits del año 0', v: '$198,6 M', t: 'c', como: '13 kits (5 del piloto + 8 playas nuevas del año 1) = 780 plazas × $250.426 + 13 tablets.', refs: ['Inversiones!B20', 'Inversiones!B16'] },
      { n: 'Inversión diferida', v: '$146,5 M', t: 'c', como: 'Desarrollo $133,8 M + gastos de oficina y servicios de la etapa 1 $10,7 M + constitución $0,97 M + impacto ambiental $0,55 M + estudio de mercado $0,44 M + Google Play $0,04 M. Se amortiza en 5 años.', refs: ['Inversiones!D30', 'p60'] },
      { n: 'Capital de trabajo inicial', v: '$96,9 M', t: 'c', como: '6 meses de los costos del año 1: (177,75 + 16,04) × 6 / 12. Criterio de la planilla de la cátedra [F31].', refs: ['FF!B79', 'p62'] },
      { n: 'Inversión total del año 0', v: '$453,5 M', t: 'c', como: '11,6 + 198,6 + 146,5 + 96,9.', refs: ['Inversiones!D37', 'p63', 'd11'] },
      { n: 'Inversión total años 0 a 4', v: '$1.180,9 M', t: 'c', como: 'Incluye los kits de los años 1 a 4, la reposición de notebooks del año 3 y de tablets de los años 3 y 4, y el capital de trabajo incremental.', refs: ['Sensibilidad!D67', 'FF!B72'] },
    ],
  },
  {
    id: 'costos', n: 9.1, titulo: 'Costos e impuestos', pagina: 65,
    resumen: 'Los costos fijos son casi todo personal. Los variables crecen con las playas. Los impuestos se calculan aparte en la hoja Impuestos.',
    valores: [
      { n: 'Costos fijos', v: '$177,75 M por año', t: 'c', como: 'RRHH 150,34 + oficina 14,69 + servicios 6,73 + publicidad 6,0.', refs: ['CF y CV!D29', 'FF!C47', 'd10'] },
      { n: 'Oficina', v: '$14,69 M por año', t: 'c', como: 'Alquiler $700.000 + expensas $267.000 [F11] + luz, internet y limpieza $256.853 por mes.', refs: ['CF y CV!D18', 'CF y CV!C17'] },
      { n: 'Mercado Pago', v: '1,49 % de los ingresos', t: 'd', como: 'Comisión a 35 días [F9]. El IVA de la comisión no es costo: se recupera como crédito fiscal. Año 1: 421,2 × 1,49 % = 6,28 M.', refs: ['CF y CV!C37', 'CF y CV!D33'] },
      { n: 'Reposición de sensores', v: '5 % del costo acumulado', t: 'c', como: 'Año 1: 780 plazas × $250.426 × 5 % = 9,77 M.', refs: ['CF y CV!C39'] },
      { n: 'Costos variables', v: '16,0 · 29,6 · 45,7 · 59,2 · 71,6 M', t: 'c', como: 'Mercado Pago + reposición.', refs: ['CF y CV!C40', 'FF!C53'] },
      { n: 'Ingresos Brutos', v: '3,5 % de los ingresos', t: 'd', como: 'Alícuota reducida de la Ley Impositiva de Tucumán [F8]. Año 1: 14,74 M.', refs: ['Impuestos!B3', 'Impuestos!C16'] },
      { n: 'Impuesto al cheque', v: '0,6 % + 0,6 %', t: 'd', como: 'Sobre lo acreditado (ingresos) y lo debitado (pagos). El 33 % se toma a cuenta de Ganancias; el 67 % es gasto deducible [F7]. Año 1: 4,70 M.', refs: ['Impuestos!C20', 'Impuestos!C21'] },
      { n: 'Ganancias', v: 'Escala 25 % / 30 % / 35 %', t: 'd', como: 'Escala de sociedades 2026 [F6], con quebrantos. Año 1: imponible 135,17 M → 33,38 + (135,17 − 133,51) × 30 % = 33,88; menos crédito del cheque 2,26 = 31,62 M a pagar.', refs: ['Impuestos!C26', 'Impuestos!C30', 'd19'] },
    ],
  },
  {
    id: 'flujo', n: 9.4, titulo: 'Flujo de fondos', pagina: 67,
    resumen: 'El flujo muestra el dinero que entra y sale cada año. Se parte del resultado antes de Ganancias, se restan los impuestos, se vuelven a sumar las amortizaciones (no son salida de caja), se restan las inversiones y en el año 5 se suman el valor residual y el recupero del capital de trabajo.',
    valores: [
      { n: 'Flujo neto', v: '−455,6 · 1,6 · 208,9 · 515,3 · 778,2 · 1.528,4 M', t: 'c', como: 'FF fila 81 = resultado + Ganancias + cheque a cuenta + amortizaciones + inversiones + valor residual + recupero de CT.', refs: ['FF!B81', 'FF!G81', 'p67', 'd12'] },
      { n: 'Año 0 = −455,6 (no −453,5)', v: '−$2,1 M de diferencia', t: 'c', como: 'Sobre los pagos de la inversión se paga impuesto a los débitos (0,6 % de 356,6 M = 2,14 M).', refs: ['FF!B65', 'Impuestos!B19', 'Estado de resultados!A22'] },
      { n: 'Año 1 casi cero', v: '$1,55 M', t: 'c', como: 'La operación genera 176,3 M (resultado neto 103,4 + amortizaciones 72,9) y se invierten 174,8 M: kits de las 11 playas del año 2 (168,0) y CT incremental (6,8).', refs: ['FF!C81', 'FF!C72', 'Fuentes y usos!C13'] },
      { n: 'Amortizaciones', v: '72,9 · 106,9 · 147,0 · 179,8 · 210,7 M', t: 'c', como: 'Lineales desde el año siguiente a la compra: sensores 5 años, tablets y notebooks 3, muebles 10, intangibles 5. Se restan para calcular el impuesto (escudo fiscal) y se vuelven a sumar.', refs: ['FF!C69', 'Amortizaciones!E20'] },
      { n: 'Valor residual', v: '$339,0 M en el año 5', t: 'c', como: 'Valor de libro = costo − amortizaciones acumuladas. Casi todo es de los sensores de los años 1 a 4. Se suma después de impuestos: venderlo a valor de libro no da ganancia gravada.', refs: ['FF!G77', 'Amortizaciones!J20'] },
      { n: 'Recupero de capital de trabajo', v: '$31,2 M', t: 'c', como: '25 % de todo el CT invertido (124,7 M). Criterio de la planilla de la cátedra [F31].', refs: ['FF!G80', 'FF!B29'] },
      { n: 'Aporte de los socios', v: '$455,6 M, todo en el año 0', t: 'c', como: 'Desde el año 1 el proyecto se financia solo: los kits nuevos se pagan con lo que genera.', refs: ['Fuentes y usos!B19', 'Fuentes y usos!B24', 'p68'] },
    ],
  },
  {
    id: 'conclusion', n: 10, titulo: 'Conclusión', pagina: 74,
    resumen: 'El proyecto se acepta por todos los criterios. La recomendación es ejecutarlo en forma condicionada y por etapas: primero el desarrollo y el piloto de 5 playas, y recién después comprar los kits de las playas siguientes, firmando antes los contratos.',
    valores: [
      { n: 'VAN al 20 %', v: '$978,4 M > 0', t: 'c', como: 'Se acepta.', refs: ['FF!B88'] },
      { n: 'TIR', v: '61,6 % > 20 %', t: 'c', como: 'Se acepta.', refs: ['FF!B89'] },
      { n: 'B/C', v: '1,43 > 1', t: 'c', como: 'Se acepta.', refs: ['B-C!B23'] },
      { n: 'Recupero', v: '2,48 años simple · 3,03 descontado', t: 'c', como: 'Menor que el horizonte de 5 años.', refs: ['FF!C86', 'FF!C87'] },
      { n: 'Riesgo principal', v: 'Los ingresos', t: 'c', como: 'La comisión del 30 % puede bajar hasta 15,8 % y los ingresos pueden caer 47,5 % antes de que el VAN sea negativo.', refs: ['Sensibilidad!C56', 'Sensibilidad!C58', 'p74', 'd20'] },
    ],
  },
];
