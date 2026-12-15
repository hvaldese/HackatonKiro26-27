# Implementation Plan: Recorrido del Donante

## Overview

Este plan implementa el recorrido completo del donante público, incluyendo la ficha ampliada de entidad (logo, misión, contacto), el formulario de donación pública con validación de duplicados, la confirmación automática con certificado, y la vista de impacto con estadísticas y comparación interanual.

## Tasks

- [x] 1. Ampliar ficha de entidad con logo, misión y contacto
  - **Dominio**: Añadir `validarLogo(archivo)` y `validarCorreo(email)` en `dominio/donantes.js`
  - **Servicio**: Ampliar `guardarEntidad()` en `datos/servicio.js` para aceptar logo (Data URL con texto alternativo), misión y contacto. Al guardar sin elegir archivo nuevo, conservar el logo actual
  - **Vista**: Añadir campos en formulario de `vistas/entidad.js` con `<input type="file">` para logo (exigiendo texto alternativo), botón "Quitar logo" para eliminar el logo guardado, campos de texto para misión y contacto
  - **Prueba**: `tests/R13-ficha-entidad-ampliada.test.mjs` (con node --test) validando logo ≤200KB, formato PNG/JPG, texto alternativo obligatorio, correo válido, campos opcionales, conservación del logo al guardar sin archivo nuevo
  - _Requisito: 13.1, 13.2, 13.3, 13.4, 13.5, 13.6, 13.7_

- [x] 2. Crear función de donación pública en servicio
  - **Dominio**: Añadir `normalizarTexto(texto)` en `dominio/donantes.js` que convierte a minúsculas y quita tildes. Reutilizar validaciones existentes de `dominio/donantes.js` y `dominio/donaciones.js`
  - **Servicio**: Añadir `donarPublicamente(datos)` en `datos/servicio.js` que valida, busca NIF duplicado comparando nombre Y domicilio normalizados (sin tildes ni mayúsculas) y verificando que no esté bloqueado, crea donante+donación si procede, emite certificado automáticamente. Debe guardar todo (donante nuevo + donación) en una sola llamada a `cambiar()` para garantizar atomicidad
  - **Prueba**: `tests/R14-donacion-publica.test.mjs` (con node --test) cubriendo NIF nuevo, NIF existente con nombre y domicilio coincidentes (normalizado), NIF existente con nombre o domicilio diferente (debe rechazar sin revelar datos), donante bloqueado (debe rechazar), validación de datos obligatorios, atomicidad de la operación (simular fallo y verificar que no queda estado inconsistente)
  - _Requisito: 14.3, 14.5, 14.6, 14.7, 14.8, 14.9, 14.12_

- [x] 3. Crear vista de donación pública
  - **Vista**: Crear `vistas/donar.js` con formulario que muestre logo/misión/contacto de entidad, campos de donante + importe + forma de pago, aviso destacado "Pago simulado: no se cobra nada", casillas obligatorias (irrevocable + consentimiento con información básica del RGPD), confirmación dentro de la misma página #/donar mostrando el certificado con botones imprimir/PDF (sin redirigir a #/certificados). Verificar que la entidad está configurada antes de permitir donar
  - **Ruta**: Registrar `#/donar` en `src/js/main.js`
  - **Prueba**: `tests/R14-vista-donar.test.mjs` (con node --test) validando el HTML devuelto: datos de entidad presentes, aviso de pago simulado visible, rechazo de datos incompletos, certificado mostrado en confirmación dentro de #/donar, advertencia si entidad no configurada
  - _Requisito: 14.1, 14.2, 14.4, 14.10, 14.11, 14.12_

- [x] 4. Crear funciones de estadísticas en dominio
  - **Dominio**: Añadir `estadisticasEjercicio(donaciones, donantes, ejercicio)` en `dominio/donaciones.js` que calcula total, número de donantes únicos, media, recurrentes (reutilizando `esRecurrente()` de `dominio/deduccion.js`), totales por mes (12 posiciones)
  - **Prueba**: `tests/R15-estadisticas.test.mjs` (con node --test) validando cálculo de total, donantes únicos, media, recurrentes, evolución mensual (12 meses), caso sin donaciones
  - _Requisito: 15.2, 15.3, 15.4, 15.5, 15.6, 15.7_

- [x] 5. Crear vista de impacto
  - **Vista**: Crear `vistas/impacto.js` con panel de estadísticas reutilizando componente `barras()` de `ui/componentes.js` para evolución mensual, tarjetas resumen para total/donantes/media/recurrentes, comparación con ejercicio anterior si existe (mostrando incremento/decremento en % y en €), tabla accesible con datos numéricos mes a mes, mensaje "Aún no hay donaciones en [año]" si no hay donaciones
  - **Ruta**: Registrar `#/impacto` en `src/js/main.js`
  - **Prueba**: `tests/R15-vista-impacto.test.mjs` (con node --test) validando el HTML devuelto: todas las estadísticas presentes, comparación con año anterior (incremento/decremento en % y €), tabla accesible con 12 filas (una por mes), mensaje cuando no hay datos, cifras en texto además de gráfico
  - _Requisito: 15.1, 15.3, 15.8, 15.9, 15.10_

- [x] 6. Enlaces desde Inicio y verificación de accesibilidad
  - **Vista**: Añadir en `vistas/inicio.js` botón "Ver impacto" y enlace "Página de donación pública" a #/donar
  - **Accesibilidad**: Verificar que logo tiene `alt` descriptivo, gráficos tienen cifras en texto (componente `barras()` ya lo cumple), formularios usan `ui/formularios.js`, foco al título, funciona a 320px (tarjetas en columna, gráfico responsive), contraste WCAG 2.1 AA, mensajes de confirmación con `role="alert"`
  - **Prueba**: `tests/R13-R15-integracion.test.mjs` (con node --test) recorrido completo verificando el HTML en cada paso: configurar entidad con logo → donar desde #/donar → verificar certificado en confirmación dentro de #/donar → ver impacto en #/impacto con datos de la donación anterior
  - _Requisito: 13 a 15 (integración)_

## Task Dependency Graph

```json
{
  "waves": [
    { "id": 0, "tasks": ["1"] },
    { "id": 1, "tasks": ["2"] },
    { "id": 2, "tasks": ["3"] },
    { "id": 3, "tasks": ["4"] },
    { "id": 4, "tasks": ["5"] },
    { "id": 5, "tasks": ["6"] }
  ]
}
```

