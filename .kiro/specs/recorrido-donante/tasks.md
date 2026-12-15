# Plan de implementación

## Tareas

- [ ] 1. Ampliar ficha de entidad con logo, misión y contacto
  - **Dominio**: Añadir `validarLogo(archivo)` y `validarCorreo(email)` en `dominio/donantes.js`
  - **Servicio**: Ampliar `guardarEntidad()` en `datos/servicio.js` para aceptar logo (Data URL), misión y contacto
  - **Vista**: Añadir campos en formulario de `vistas/entidad.js` con `<input type="file">` para logo, campos de texto para misión y contacto
  - **Prueba**: `tests/R13-ficha-entidad-ampliada.test.mjs` validando logo ≤200KB, formato PNG/JPG, correo válido, campos opcionales
  - _Requisito: 13.1, 13.2, 13.3, 13.4, 13.5, 13.6, 13.7_

- [ ] 2. Crear función de donación pública en servicio
  - **Dominio**: Reutilizar validaciones existentes de `dominio/donantes.js` y `dominio/donaciones.js`
  - **Servicio**: Añadir `donarPublicamente(datos)` en `datos/servicio.js` que valida, busca NIF duplicado con comparación exacta de nombre, crea donante+donación si procede, emite certificado automáticamente
  - **Prueba**: `tests/R14-donacion-publica.test.mjs` cubriendo NIF nuevo, NIF existente con nombre igual, NIF existente con nombre diferente (debe rechazar sin revelar datos), validación de datos obligatorios
  - _Requisito: 14.3, 14.5, 14.6, 14.7, 14.8, 14.9_

- [ ] 3. Crear vista de donación pública
  - **Vista**: Crear `vistas/donar.js` con formulario que muestre logo/misión/contacto de entidad, campos de donante + importe + forma de pago, aviso de pago simulado, casillas obligatorias (irrevocable + consentimiento), página de confirmación con certificado y botones imprimir/PDF
  - **Ruta**: Registrar `#/donar` en `src/js/main.js`
  - **Prueba**: `tests/R14-vista-donar.test.mjs` validando que se muestran datos de entidad, se rechazan datos incompletos, se genera certificado tras donación exitosa
  - _Requisito: 14.1, 14.2, 14.4, 14.10, 14.11_

- [ ] 4. Crear funciones de estadísticas en dominio
  - **Dominio**: Añadir `estadisticasEjercicio(donaciones, donantes, ejercicio)` en `dominio/donaciones.js` que calcula total, número de donantes únicos, media, recurrentes (reutilizando `esRecurrente()` de `dominio/deduccion.js`), totales por mes
  - **Prueba**: `tests/R15-estadisticas.test.mjs` validando cálculo de total, donantes únicos, media, recurrentes, evolución mensual, caso sin donaciones
  - _Requisito: 15.2, 15.3, 15.4, 15.5, 15.6, 15.7_

- [ ] 5. Crear vista de impacto
  - **Vista**: Crear `vistas/impacto.js` con panel de estadísticas reutilizando componente `barras()` de `ui/componentes.js` para evolución mensual, tarjetas resumen para total/donantes/media/recurrentes, comparación con ejercicio anterior si existe, tabla accesible con datos numéricos, mensaje si no hay donaciones
  - **Ruta**: Registrar `#/impacto` en `src/js/main.js`
  - **Prueba**: `tests/R15-vista-impacto.test.mjs` validando que se muestran todas las estadísticas, comparación con año anterior, tabla accesible, mensaje cuando no hay datos
  - _Requisito: 15.1, 15.8, 15.9, 15.10_

- [ ] 6. Enlaces desde Inicio y verificación de accesibilidad
  - **Vista**: Añadir en `vistas/inicio.js` botón "Ver impacto" y enlace "Página de donación pública" a #/donar
  - **Accesibilidad**: Verificar que logo tiene `alt` descriptivo, gráficos tienen cifras en texto, formularios usan `ui/formularios.js`, foco al título, funciona a 320px, contraste WCAG AA
  - **Prueba**: `tests/R13-R15-integracion.test.mjs` recorrido completo: configurar entidad con logo → donar desde #/donar → verificar certificado → ver impacto en #/impacto
  - _Requisito: 13 a 15 (integración)_
