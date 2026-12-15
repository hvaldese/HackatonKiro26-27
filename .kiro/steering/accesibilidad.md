---
inclusion: fileMatch
fileMatchPattern: "src/**"
---
# Accesibilidad y diseño responsive (WCAG 2.1 AA)

Toda pantalla nueva o modificada debe cumplir esto:

- Un solo `h1`, encabezados sin saltos de nivel y `lang="es"`.
- Todo se maneja con el teclado y el foco se ve. Usar `button` para acciones y `a` para navegar.
- Contraste mínimo de 4,5:1. El color nunca es la única señal.
- Campos con los ayudantes de `ui/formularios.js`: incluyen etiqueta, ayuda y error asociados.
- Los botones repetidos en una tabla llevan texto oculto que los distingue («Eliminar donación de…»).
- Sin desplazamiento horizontal a 320 px. Botones de 44 px de alto como mínimo.
- Tablas con el componente `tabla()`: en el móvil se convierten en fichas.
- Cada pantalla lleva `intro(normal, facil)`. La versión fácil usa frases cortas, una idea por frase.
- Funciona con «Alto contraste» y «Sin movimiento» activados.
