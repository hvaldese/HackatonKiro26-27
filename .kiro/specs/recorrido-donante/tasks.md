# Implementation Plan: Recorrido del Donante

## Overview

Este plan implementa el recorrido completo del donante pÃºblico, incluyendo la ficha ampliada de entidad (logo, misiÃ³n, contacto), el formulario de donaciÃ³n pÃºblica con validaciÃ³n de duplicados, la confirmaciÃ³n automÃ¡tica con certificado, y la vista de impacto con estadÃ­sticas y comparaciÃ³n interanual.

## Tasks

- [x] 1. Ampliar ficha de entidad con logo, misiÃ³n y contacto
  - **Dominio**: AÃ±adir `validarLogo(archivo)` y `validarCorreo(email)` en `dominio/donantes.js`
  - **Servicio**: Ampliar `guardarEntidad()` en `datos/servicio.js` para aceptar logo (Data URL con texto alternativo), misiÃ³n y contacto. Al guardar sin elegir archivo nuevo, conservar el logo actual
  - **Vista**: AÃ±adir campos en formulario de `vistas/entidad.js` con `<input type="file">` para logo (exigiendo texto alternativo), botÃ³n "Quitar logo" para eliminar el logo guardado, campos de texto para misiÃ³n y contacto
  - **Prueba**: `tests/R13-ficha-entidad-ampliada.test.mjs` (con node --test) validando logo â‰¤200KB, formato PNG/JPG, texto alternativo obligatorio, correo vÃ¡lido, campos opcionales, conservaciÃ³n del logo al guardar sin archivo nuevo
  - _Requisito: 13.1, 13.2, 13.3, 13.4, 13.5, 13.6, 13.7_

- [ ] 2. Crear funciÃ³n de donaciÃ³n pÃºblica en servicio
  - **Dominio**: AÃ±adir `normalizarTexto(texto)` en `dominio/donantes.js` que convierte a minÃºsculas y quita tildes. Reutilizar validaciones existentes de `dominio/donantes.js` y `dominio/donaciones.js`
  - **Servicio**: AÃ±adir `donarPublicamente(datos)` en `datos/servicio.js` que valida, busca NIF duplicado comparando nombre Y domicilio normalizados (sin tildes ni mayÃºsculas) y verificando que no estÃ© bloqueado, crea donante+donaciÃ³n si procede, emite certificado automÃ¡ticamente. Debe guardar todo (donante nuevo + donaciÃ³n) en una sola llamada a `cambiar()` para garantizar atomicidad
  - **Prueba**: `tests/R14-donacion-publica.test.mjs` (con node --test) cubriendo NIF nuevo, NIF existente con nombre y domicilio coincidentes (normalizado), NIF existente con nombre o domicilio diferente (debe rechazar sin revelar datos), donante bloqueado (debe rechazar), validaciÃ³n de datos obligatorios, atomicidad de la operaciÃ³n (simular fallo y verificar que no queda estado inconsistente)
  - _Requisito: 14.3, 14.5, 14.6, 14.7, 14.8, 14.9, 14.12_

- [ ] 3. Crear vista de donaciÃ³n pÃºblica
  - **Vista**: Crear `vistas/donar.js` con formulario que muestre logo/misiÃ³n/contacto de entidad, campos de donante + importe + forma de pago, aviso destacado "Pago simulado: no se cobra nada", casillas obligatorias (irrevocable + consentimiento con informaciÃ³n bÃ¡sica del RGPD), confirmaciÃ³n dentro de la misma pÃ¡gina #/donar mostrando el certificado con botones imprimir/PDF (sin redirigir a #/certificados). Verificar que la entidad estÃ¡ configurada antes de permitir donar
  - **Ruta**: Registrar `#/donar` en `src/js/main.js`
  - **Prueba**: `tests/R14-vista-donar.test.mjs` (con node --test) validando el HTML devuelto: datos de entidad presentes, aviso de pago simulado visible, rechazo de datos incompletos, certificado mostrado en confirmaciÃ³n dentro de #/donar, advertencia si entidad no configurada
  - _Requisito: 14.1, 14.2, 14.4, 14.10, 14.11, 14.12_

- [ ] 4. Crear funciones de estadÃ­sticas en dominio
  - **Dominio**: AÃ±adir `estadisticasEjercicio(donaciones, donantes, ejercicio)` en `dominio/donaciones.js` que calcula total, nÃºmero de donantes Ãºnicos, media, recurrentes (reutilizando `esRecurrente()` de `dominio/deduccion.js`), totales por mes (12 posiciones)
  - **Prueba**: `tests/R15-estadisticas.test.mjs` (con node --test) validando cÃ¡lculo de total, donantes Ãºnicos, media, recurrentes, evoluciÃ³n mensual (12 meses), caso sin donaciones
  - _Requisito: 15.2, 15.3, 15.4, 15.5, 15.6, 15.7_

- [ ] 5. Crear vista de impacto
  - **Vista**: Crear `vistas/impacto.js` con panel de estadÃ­sticas reutilizando componente `barras()` de `ui/componentes.js` para evoluciÃ³n mensual, tarjetas resumen para total/donantes/media/recurrentes, comparaciÃ³n con ejercicio anterior si existe (mostrando incremento/decremento en % y en â‚¬), tabla accesible con datos numÃ©ricos mes a mes, mensaje "AÃºn no hay donaciones en [aÃ±o]" si no hay donaciones
  - **Ruta**: Registrar `#/impacto` en `src/js/main.js`
  - **Prueba**: `tests/R15-vista-impacto.test.mjs` (con node --test) validando el HTML devuelto: todas las estadÃ­sticas presentes, comparaciÃ³n con aÃ±o anterior (incremento/decremento en % y â‚¬), tabla accesible con 12 filas (una por mes), mensaje cuando no hay datos, cifras en texto ademÃ¡s de grÃ¡fico
  - _Requisito: 15.1, 15.3, 15.8, 15.9, 15.10_

- [ ] 6. Enlaces desde Inicio y verificaciÃ³n de accesibilidad
  - **Vista**: AÃ±adir en `vistas/inicio.js` botÃ³n "Ver impacto" y enlace "PÃ¡gina de donaciÃ³n pÃºblica" a #/donar
  - **Accesibilidad**: Verificar que logo tiene `alt` descriptivo, grÃ¡ficos tienen cifras en texto (componente `barras()` ya lo cumple), formularios usan `ui/formularios.js`, foco al tÃ­tulo, funciona a 320px (tarjetas en columna, grÃ¡fico responsive), contraste WCAG 2.1 AA, mensajes de confirmaciÃ³n con `role="alert"`
  - **Prueba**: `tests/R13-R15-integracion.test.mjs` (con node --test) recorrido completo verificando el HTML en cada paso: configurar entidad con logo â†’ donar desde #/donar â†’ verificar certificado en confirmaciÃ³n dentro de #/donar â†’ ver impacto en #/impacto con datos de la donaciÃ³n anterior
  - _Requisito: 13 a 15 (integraciÃ³n)_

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

