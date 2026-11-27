# LugarYa Defensa

Soporte para la defensa del Trabajo Final Integrador de **Economía (UTN-FRT), comisión 3K3**: el proyecto LugarYa (un sensor por plaza en playas de estacionamiento) explicado valor por valor.

- **Estudiar**: los 10 pasos del informe, cada valor con su origen (dato con fuente, decisión del proyecto o fórmula) y la celda o página donde está. Los indicadores (Td, VAN, TIR, B/C, recupero, punto de equilibrio y sensibilidad), con teoría de Córdoba Padilla y Arboleda Vélez, el cálculo en la planilla y su lectura.
- **Defensa**: 93 preguntas en tres niveles (básico 1 min, intermedio 2 min, difícil 3 min) con un parquímetro como reloj, y un filtro con lo que anticipó el profesor: VAN, TIR, Td, amortizaciones e inversiones. Al tocar «Terminé» o cuando vence el tiempo aparece la respuesta modelo con la hoja y celda, la página del informe o la diapositiva que la respalda. Cada persona se autoevalúa y después puede repasar solo las que no le salieron.
- **Archivos**: la planilla navegable (tocar una celda muestra su fórmula como en un Excel en español, con enlaces a las celdas de las que depende), el informe Word página por página y las diapositivas.
- **Presentar**: el guion de la exposición (20 pasos, unos 12 minutos), que se puede ensayar con las diapositivas, la planilla o el informe de fondo, con cronómetro y pantalla completa.
- **Presentación contra planilla**: las 13 diferencias entre el PowerPoint y la planilla final (por ejemplo, la diapositiva 14 dice TIR 53,9 % y la planilla, 61,6 %) y qué decir si las marcan.

Resultado del proyecto: **VAN $978,4 M al 20 %, TIR 61,6 %, B/C 1,43, recupero 2,48 años (3,03 descontado). Se acepta.**

## Usarlo

Es HTML, CSS y JavaScript con módulos ES, sin compilación. Los navegadores no cargan módulos desde `file://`, así que para usarlo localmente se levanta un servidor estático en esta carpeta:

```
python3 -m http.server 8000      # y abrir http://localhost:8000
```

El progreso de la defensa (qué preguntas sabías) se guarda en el navegador de cada persona.

## Cómo está organizado

La estructura cuenta de qué trata el sitio (arquitectura *screaming*, igual que Economizando Ando):

```
index.html                 barra, navegación (dock en móvil) y <main>
src/main.js                raíz de composición: rutas por hash y vistas
src/proyecto/              el proyecto: recorrido por pasos, indicadores y discrepancias con el PPTX
src/defensa/               banco de preguntas por nivel y autoevaluación
src/presentacion/          guion de la exposición (un paso por diapositiva)
src/archivos/              GENERADO desde el Excel y el Word (no editar a mano)
src/vistas/                inicio, estudiar, defensa, archivos y presentar
src/ui/ src/nucleo/        armazón, íconos, parquímetro, referencias; DOM, almacenamiento y rutas
imagenes/                  GENERADO: páginas del informe y diapositivas en WebP
herramientas/extraer.py    genera src/archivos/ e imagenes/ a partir de los tres archivos del proyecto
tests/                     npm test
```

### Si cambian el Excel, el Word o el PowerPoint

Los archivos fuente están en la carpeta de arriba (`../`). Se regenera todo con:

```
python3 herramientas/extraer.py            # planilla + informe + diapositivas (requiere LibreOffice, poppler e ImageMagick)
python3 herramientas/extraer.py planilla   # solo la planilla
npm test                                   # verifica que cada celda, página y diapositiva citada exista y que las cifras clave coincidan
```

Las diapositivas usan fuentes de Canva (Arimo y DM Serif Display): `herramientas/fuentes.conf` las mapea para LibreOffice sin instalar nada en el sistema.

## Diseño

Mobile-first: en el celular todo se alcanza desde el dock inferior y, desde 1024 px, la misma navegación sube a la barra. La estética sale del tema del proyecto: el asfalto y la pintura de demarcación de una playa (la portada dibuja el flujo de fondos como una fila de plazas), el azul de las diapositivas de LugarYa y los dos estados del sensor, libre y ocupado. La tipografía es Barlow, nacida de la señalética vial. El reloj de la defensa es un parquímetro.

### Principios de diseño de interfaces de Sommerville

| Principio | Cómo se aplica |
|---|---|
| Familiaridad del usuario | Vocabulario de la cátedra (VAN, TIR, Td, FF, «Paso 9»); la planilla se ve como Excel: letras de columna, números de fila, referencias `FF!B88` y fórmulas en español (`VNA`, `TIR`, `;`). |
| Consistencia | Una misma pieza para citar un archivo en todo el sitio (chip de planilla, informe o diapositiva); los mismos cinco destinos en el mismo orden en móvil y escritorio; el mismo color para el mismo significado. |
| Mínima sorpresa | Cada botón dice lo que hace («Terminé», «Ensayar desde acá»); el reloj no avanza solo de pregunta: espera la autoevaluación. |
| Recuperabilidad | Pausar, sumar 30 s, confirmar antes de salir de una práctica o de borrar calificaciones, y repasar las falladas. |
| Guía al usuario | Respuesta modelo con dónde verla; mensajes de error que dicen qué hacer («Probá con Mezclado»); estados vacíos con una acción. |
| Diversidad de usuarios | Táctil y teclado (Enter, P, 1/2/3, flechas), tema claro y oscuro, movimiento reducido respetado, foco visible y lectores de pantalla (avisos del reloj solo cuando importan). |

Estilos de interacción: selección por menú (navegación, nivel y tema), manipulación directa (tocar una celda para ver su fórmula y seguir sus referencias) y formulario (notas y filtros). En la presentación de la información, el color nunca va solo: libre/ocupado, «a la vista», «la sabía/no la sabía» siempre llevan texto o ícono.
