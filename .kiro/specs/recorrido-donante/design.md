# Diseño: recorrido-donante

## Decisiones

| Decisión | Motivo | Coste asumido |
|---|---|---|
| Logo como Data URL en localStorage | Funciona sin servidor y sin dependencias externas | Aumenta el tamaño del almacenamiento local |
| Pago simulado sin pasarela | El prototipo no puede procesar pagos reales | No hay validación real de pago |
| Validación de NIF duplicado con comparación exacta de nombre | Evita donaciones con identidad ajena sin revelar datos del RGPD | Requiere coincidencia exacta, puede rechazar variantes legítimas |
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

**Donación pública**: nueva función en `datos/servicio.js` llamada `donarPublicamente({ donante, importe, formaPago, irrevocable, consentimiento })` que:
1. Valida los datos del donante y la donación
2. Busca si existe un NIF igual
3. Si existe y el nombre coincide exactamente, añade la donación
4. Si existe y el nombre NO coincide, rechaza con error genérico
5. Si no existe, crea el donante y la donación
6. Emite el certificado individual automáticamente
7. Devuelve el certificado

**Estadísticas**: nuevas funciones en `dominio/donaciones.js`:
- `estadisticasEjercicio(donaciones, donantes, ejercicio)` que calcula:
  - Total en céntimos
  - Número de donantes únicos
  - Donación media
  - Número de recurrentes (reutiliza lógica de `dominio/deduccion.js`)
  - Totales por mes (12 posiciones, algunas pueden ser cero)

**Recurrencia**: reutilizar `esRecurrente()` de `dominio/deduccion.js`.

## Interfaz

**Página de donación (#/donar)**:
- Logo centrado si existe
- Misión en párrafo destacado si existe
- Formulario con campos de donante + importe + forma de pago
- Aviso destacado: "El pago es simulado. No introduzcas datos reales de tarjeta."
- Casilla de irrevocabilidad obligatoria
- Bloque de privacidad con casilla obligatoria
- Botón "Completar donación"
- Al finalizar: página de confirmación con el certificado y botones "Imprimir" y "Descargar PDF"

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
- Error genérico para NIF duplicado con nombre diferente: "No se puede procesar la donación. Verifica tus datos o contacta con la entidad."
- Error para logo grande: "El archivo supera 200 KB. Usa una imagen más pequeña."
- Error para formato incorrecto: "Solo se aceptan imágenes PNG o JPG."

## Seguridad y privacidad

- **NIF duplicado**: NO revelar si un NIF existe en el sistema para proteger datos personales (artículo 32 LOPDGDD)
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
