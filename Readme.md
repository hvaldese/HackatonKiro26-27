# Recibí

Aplicación web para que una ONG registre las donaciones en dinero que recibe y emita certificados fiscales según la Ley 49/2002. Proyecto para el Hackathon Kiro AWS × Campus Digital FP ([briefing](docs/briefing.md)).

![Página de inicio con el total del año, las tareas pendientes y el último certificado emitido](images/inicio.png)

## Arrancar

Necesitas [Node.js](https://nodejs.org) 20 o superior. No hay que instalar dependencias.

```bash
npm start
```

Abre <http://localhost:8000> y pulsa **Probar con datos ficticios**.

Sin Node también funciona: `python -m http.server 8000` en esta carpeta. No abras `index.html` con doble clic, porque el navegador bloquea los módulos.

Otros comandos: `npm test` (pruebas), `npm run datos` (regenera los datos ficticios) y `npm run secretos` (busca claves en el código).

## Publicar en GitHub Pages

En el repositorio: **Settings > Pages > Deploy from a branch > main > / (root) > Save**.

## Qué hace

| Nivel | Funcionalidad | Estado |
|---|---|---|
| Núcleo | Ficha de la entidad, donantes, donaciones y certificado individual imprimible | Hecho |
| Mejoras | Certificado anual, PDF, donaciones periódicas e histórico por donante | Hecho |
| Desafío | Simulador del IRPF con donantes recurrentes y borrador del modelo 182 | Hecho |
| Ampliación | Página pública de donación y cuadro de mando con estadísticas | Hecho |

## Cómo está organizado

```
.kiro/      especificaciones, steering, hooks y skill
src/js/     dominio (reglas), datos (operaciones), ui (piezas), vistas (pantallas)
data/       datos ficticios de la demo
scripts/    servidor local, generador de datos y búsqueda de secretos
tests/      pruebas automáticas, nombradas por requisito
docs/       briefing y guion del pitch
```

El proceso va de [requisitos](.kiro/specs/donaciones-certificado-fiscal/requirements.md) a [diseño](.kiro/specs/donaciones-certificado-fiscal/design.md), [tareas](.kiro/specs/donaciones-certificado-fiscal/tasks.md), código y pruebas.

**Uso de IA.** La primera versión (especificaciones, código, pruebas y documentación) se generó con Claude a partir del briefing. El buscador de donantes (tarea 12.1) y el recorrido del donante público con página de donación y estadísticas (requisitos 13 a 15) se implementaron con Kiro a partir de su especificación, con revisión de Claude. Las tareas 12.2 a 12.4 quedan pendientes.

## Accesibilidad

| Requisito | Estado | Cómo se comprobó |
|---|---|---|
| Uso con teclado y foco visible | Cumple | Registro de una donación y su certificado sin ratón, menú y diálogos |
| Contraste de 4,5:1 | Cumple | axe-core 4.14 en 19 pantallas, y en 5 con alto contraste |
| Etiquetas en los formularios y errores asociados | Cumple | axe-core y envío de formularios vacíos |
| Texto alternativo, encabezados e idioma | Cumple | axe-core en 19 pantallas |
| Ampliación al 200 % | Cumple | Ventana equivalente de 640 px, sin pérdida de contenido |
| Alto contraste, lectura fácil y sin movimiento | Incluido | Botón «Opciones de lectura» |
| Lectura en voz alta | Incluido, falta probar con sonido | Usa la voz del navegador |
| Lector de pantalla | Pendiente | Tarea 12.4 |

Una herramienta automática no detecta todos los problemas: que axe-core dé cero errores no equivale a una auditoría completa.

## Diseño responsive

| Requisito | Estado | Cómo se comprobó |
|---|---|---|
| Sin desplazamiento horizontal desde 320 px | Cumple | 19 pantallas a 320, 820 y 1280 px |
| Botones cómodos de pulsar (44 px) | Cumple | Medición automática en las mismas pantallas |
| Vista para tableta | Cumple | 820 px |
| Tablas y gráficos adaptados | Cumple | En el móvil, cada fila es una ficha |

## Protección de datos

Aviso legal y política de privacidad en todas las páginas, casilla sin marcar con registro de la versión aceptada, NIF oculto en los listados, y exportación, corrección y borrado o bloqueo de los datos de cada donante.

No hay usuarios ni contraseñas. Los datos se guardan sin cifrar en el navegador, así que **no debe usarse con datos reales**.

## Datos ficticios

Las personas, domicilios y entidades de `data/datos-demo.json` son inventados. Los NIF tienen formato correcto, para que pasen la validación, pero usan rangos de prueba: `999999xx` para personas y código de provincia `00` para entidades.

## Límites

- El simulador es orientativo: supone que solo se dona a esta entidad y no incluye deducciones autonómicas.
- El fichero del modelo 182 es un borrador. No se ha validado en la sede de la Agencia Tributaria.

## Normativa y licencias

Ley 49/2002 (artículos 16, 19, 20 y 24), Real Decreto 1270/2003 (artículo 6) y Orden EHA/3021/2007 (modelo 182). Incluye [jsPDF](src/vendor/jspdf-LICENSE.txt) (MIT) y [Atkinson Hyperlegible Next](src/fuentes/LICENSE.txt) (SIL OFL).
