# Diseño: donaciones con certificado fiscal

## Decisiones

| Decisión | Motivo | Coste asumido |
|---|---|---|
| Aplicación web estática, sin servidor | Arranca sin instalar nada, se publica en GitHub Pages y los datos personales no salen del equipo | Un solo equipo, sin copias automáticas ni usuarios |
| JavaScript con módulos, sin framework | Todo el código se puede leer y explicar; no hay compilación | La navegación y las plantillas son propias (unas 100 líneas) |
| Importes en céntimos enteros | Evita errores de redondeo (`0,1 + 0,2`) | Hay que convertir al leer y al mostrar |
| El certificado guarda una copia de los datos | Un documento emitido no puede cambiar | Algo de información repetida |
| Reglas fiscales en un único objeto (`NORMATIVA`) | Si cambia la ley, se toca un solo sitio | Solo cubre ejercicios desde 2024 |
| jsPDF incluido en el proyecto | Funciona sin conexión y sin depender de un CDN | 420 KB, que solo se cargan al pedir el PDF |

## Arquitectura

```mermaid
flowchart LR
  V["vistas/ · pantallas"] --> S["datos/servicio.js · operaciones"]
  V --> U["ui/ · formularios, certificado, PDF"]
  S --> D["dominio/ · reglas puras"]
  U --> D
  S --> A["datos/almacen.js"]
  A --> L[("localStorage")]
```

- **dominio/** no conoce ni la pantalla ni el almacenamiento. Por eso se prueba con Node, sin navegador.
- **servicio.js** es la única puerta para cambiar datos. Trabaja sobre una copia: si una regla falla, no se guarda nada.
- **vistas/** devuelven `{ titulo, contenido, montar }`. `main.js` elige la vista según la dirección (`#/donantes`).

## Modelo de datos

```
entidad      denominacion, nif, domicilio, finalidad, representante, cargo, acogidaLey49, consentimiento
donante      id, tipo, nombre, apellidos | razonSocial, nif, direccion, codigoPostal, municipio, bloqueado, consentimiento
donacion     id, donanteId, fecha, importe (céntimos), formaPago, irrevocable, planId?
plan         id, donanteId, importe, formaPago, periodicidad, inicio, activo, descartadas?
certificado  id, numero, tipo, estado, ejercicio, fechaEmision, entidad{}, donante{}, donaciones[], total
```

## Reglas principales

**Emisión.** `impedimentos()` devuelve los motivos que impiden certificar. Si la lista está vacía, `crearCertificado()` genera la copia. `menciones()` redacta los textos legales para la página y para el PDF.

**Recurrencia.** `previo > 0`, `anterior >= previo` y `actual >= anterior`.

**Modelo 182.** El porcentaje de las personas físicas es el de la parte que supera 250 €, o el del primer tramo si no se superan. La provincia sale de las dos primeras cifras del código postal.

## Errores

Las reglas devuelven `{ campo: mensaje }`. El servicio los lanza como `ErrorValidacion` y el formulario los enseña en un resumen con enlaces y junto a cada campo.

## Seguridad

- `html\`\`` escapa todo lo que se interpola, lo que evita inyectar código a través de un nombre.
- La política CSP solo permite recursos propios y prohíbe scripts en línea.
- El servidor local escucha solo en `127.0.0.1` y publica solo `src/` y `data/`.
- El CSV neutraliza los textos que empiezan como una fórmula.
- No hay contraseñas ni claves. `npm run secretos` lo comprueba.

## Interfaz

Un talonario autocopiativo: blanco para quien dona, amarillo para la entidad y rosa para Hacienda. La tipografía, Atkinson Hyperlegible Next, está pensada para personas con baja visión.

## Fuera de alcance

Usuarios y contraseñas, varias entidades, donaciones en especie, firma electrónica y presentación real del modelo 182. Para usarlo con datos reales haría falta un servidor con acceso identificado, cifrado y copias de seguridad.
