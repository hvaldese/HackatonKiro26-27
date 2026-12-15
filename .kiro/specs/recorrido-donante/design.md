# Diseño: recorrido-donante

## Decisiones

| Decisión | Motivo | Coste asumido |
|---|---|---|
| Logo como Data URL en localStorage | Funciona sin servidor y sin dependencias externas | Aumenta el tamaño del almacenamiento local |
| Pago simulado sin pasarela | El prototipo no puede procesar pagos reales | No hay validación real de pago |
| Validación de NIF duplicado con comparación normalizada de nombre y domicilio | Evita donaciones con identidad ajena sin revelar datos del RGPD | Requiere coincidencia sin distinguir tildes ni mayúsculas |
| Estadísticas calculadas en cliente | Sin servidor, todo se procesa en el navegador | Puede ser lento con miles de donaciones (fuera del alcance del prototipo) |
| Reutilizar componentes existentes | Mantiene coherencia con el resto de la aplicación | Ninguno |

## Arquitectura

Reutiliza la arquitectura existente:

```mermaid
flowchart LR
  V["vistas/donar.js, vistas/impacto.js"] --> S["datos/servicio.js"]
  V --> U["ui/formularios.js, ui/componentes.js"]
  S --> D["dominio/donantes.js, dominio/donaciones.js"]
  S --> A["datos/almacen.js"]
  A --> L[("localStorage")]
```

Nuevas vistas:
- **vistas/donar.js**: página pública de donación con formulario y confirmación
- **vistas/impacto.js**: panel de estadísticas para la ONG

## Cambios en el modelo de datos

```
entidad (ampliado)
  + logo?: { data: string (Data URL), alt: string }
  + mision?: string
  + contacto?: string
```

No se añaden campos nuevos a donante ni donacion: se reutilizan los existentes.

## Reglas principales

**Validación de logo**: en `dominio/donantes.js`, añadir `validarLogo(archivo)` que comprueba tipo MIME (image/png, image/jpeg) y tamaño ≤ 200 KB.

**Validación de correo**: en `dominio/donantes.js`, añadir `validarCorreo(email)` con expresión regular básica.

**Normalización de texto**: en `dominio/donantes.js`, añadir `normalizarTexto(texto)` que convierte a minúsculas y quita tildes para comparaciones.

**Donación pública**: nueva función en `datos/servicio.js` llamada `donarPublicamente({ donante, importe, formaPago, irrevocable, consentimiento })` que:
1. Valida los datos del donante y la donación
2. Busca si existe un NIF igual
3. Si existe, normaliza nombre y domicilio del existente y del nuevo:
   - Si ambos coinciden (sin tildes ni mayúsculas) Y el donante no está bloqueado: añade la donación
   - Si algo no coincide O está bloqueado: rechaza con error genérico
4. Si no existe, crea el donante y la donación
5. El certificado usa el domicilio escrito en esta donación (no el almacenado)
6. Guarda todo (donante si es nuevo + donación) en una sola llamada a `cambiar()` (transacción atómica)
7. Emite el certificado individual automáticamente
8. Devuelve el certificado

NOTA: La atomicidad de `donarPublicamente()` debe probarse para garantizar que un fallo no deja el almacén en estado inconsistente.

**Estadísticas**: nuevas funciones en `dominio/donaciones.js`:
- `estadisticasEjercicio(donaciones, donantes, ejercicio)` que calcula:
  - Total en céntimos
  - Número de donantes únicos
  - Donación media
  - Número de recurrentes (reutiliza lógica de `dominio/deduccion.js`)
  - Totales por mes (12 posiciones, algunas pueden ser cero)

**Recurrencia**: reutilizar `esRecurrente()` de `dominio/deduccion.js`.

**Gestión de logo**: al guardar la ficha de entidad sin elegir archivo nuevo, conservar el logo actual. Añadir botón "Quitar logo" que elimina el logo guardado.

## Interfaz

**Página de donación (#/donar)**:
- Logo centrado si existe
- Misión en párrafo destacado si existe
- Formulario con campos de donante + importe + forma de pago
- Aviso destacado: "Pago simulado: no se cobra nada"
- Casilla de irrevocabilidad obligatoria
- Bloque de privacidad con casilla obligatoria
- Botón "Completar donación"
- Al finalizar: dentro de la misma página #/donar, mostrar confirmación con el certificado y botones "Imprimir" y "Descargar PDF" (sin redirigir a #/certificados, porque esa pantalla permite anular)

**Página de impacto (#/impacto)**:
- Título: "Impacto en [año actual]"
- Panel resumen con 4 tarjetas: total, donantes, media, recurrentes
- Si hay año anterior: comparación con incremento/decremento en % y en €
- Gráfico de barras con evolución mensual (reutiliza componente `barras()` de `ui/componentes.js`)
- Tabla accesible con los datos numéricos mes a mes
- Si no hay donaciones: mensaje "Aún no hay donaciones en [año]" y enlace a registrar donación

**Enlaces desde Inicio**:
- Botón "Ver impacto" en la sección principal
- Enlace "Página de donación pública" en sección "Por hacer" o nueva sección "Enlaces"

## Errores

- Reutiliza `ErrorValidacion` y sistema de errores existente
- Error genérico para NIF duplicado con nombre o domicilio diferente, o donante bloqueado: "No se puede procesar la donación. Verifica tus datos o contacta con la entidad."
- Error para logo grande: "El archivo supera 200 KB. Usa una imagen más pequeña."
- Error para formato incorrecto: "Solo se aceptan imágenes PNG o JPG."

## Seguridad y privacidad

- **NIF duplicado**: NO revelar si un NIF existe en el sistema para proteger datos personales (artículo 5.1.f del RGPD, principio de confidencialidad)
- **Logo**: Data URL se almacena en localStorage, no se envía a ningún servidor
- **Contacto**: el correo es visible en la página pública de donación
- **Validación de correo**: solo formato básico, no se envían correos reales en el prototipo
- Reutiliza CSP y escapado existente con `html\`\``

## Accesibilidad

- Logo con atributo `alt` obligatorio y descriptivo
- Gráficos con cifras siempre en texto (componente `barras()` ya lo cumple)
- Formulario con ayudantes de `ui/formularios.js` (etiquetas, errores asociados)
- Foco al título al cargar cada página (patrón existente en main.js)
- Funciona a 320 px: tarjetas en columna, gráfico responsive
- Contraste WCAG 2.1 AA en todos los elementos (reutiliza CSS existente)
- Mensajes de confirmación con `role="alert"` para lectores de pantalla

## Fuera de alcance

- Pasarela de pago real (Stripe, Redsys, etc.)
- Envío de correos automáticos de confirmación
- Captcha o protección contra spam en el formulario público
- Autenticación para acceder a #/impacto (cualquiera con la URL puede verlo)
- Exportación de estadísticas a CSV o PDF
- Filtros avanzados en estadísticas (por forma de pago, rango de fechas)
- Comparación entre varios ejercicios (solo actual vs anterior)
