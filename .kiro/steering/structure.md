---
inclusion: always
---
# Estructura

- `src/js/dominio/`: reglas puras. No pueden importar nada de `ui/`, `vistas/` ni `datos/`.
- `src/js/datos/`: almacén y operaciones. `servicio.js` es el único que modifica los datos.
- `src/js/ui/`: piezas de interfaz reutilizables.
- `src/js/vistas/`: una pantalla o grupo de pantallas por fichero.
- `tests/`: cada prueba empieza por el requisito que comprueba, por ejemplo `R4.3`.
- `scripts/`: servidor local, datos ficticios y búsqueda de secretos.

Una regla nueva va en `dominio/` con su prueba. Después se usa desde el servicio y, por último, desde la vista.
