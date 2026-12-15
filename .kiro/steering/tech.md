---
inclusion: always
---
# Tecnología y convenciones

- HTML, CSS y JavaScript con módulos. Sin framework, sin compilación y sin dependencias nuevas salvo petición expresa.
- Node 20 o superior, solo para el servidor local, los datos y las pruebas.
- Código, comentarios, interfaz y documentación en español. Nombres que digan lo que hacen.
- Importes siempre en céntimos enteros. Fechas siempre como texto `aaaa-mm-dd`.
- Toda interpolación en HTML pasa por la plantilla `html` de `src/js/ui/html.js`.
- Sin estilos ni scripts en línea: la política CSP los bloquea.
- Nunca escribir contraseñas, claves ni tokens en el repositorio.

## Comandos

- `npm start`: abre la aplicación en http://localhost:8000
- `npm test`: ejecuta las pruebas
- `npm run datos`: vuelve a generar los datos ficticios
- `npm run secretos`: busca claves escritas en el código

## Edición de archivos en Windows

- **Nunca usar Get-Content ni Set-Content**: rompen las tildes y caracteres especiales.
- Usar siempre las herramientas de edición de archivos de Kiro (read_file, str_replace, fs_write).
