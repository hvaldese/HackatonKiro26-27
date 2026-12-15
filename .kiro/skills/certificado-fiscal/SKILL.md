---
name: certificado-fiscal
description: Revisar o modificar los certificados de donación, sus textos legales, la deducción del IRPF o el modelo 182. Usar cuando se toque certificados.js, deduccion.js, modelo182.js o pdf.js, o cuando cambie la Ley 49/2002.
---
# Certificado fiscal de donaciones

## Contenido obligatorio

Artículo 24 de la Ley 49/2002 y artículo 6 del Real Decreto 1270/2003, para donaciones en dinero:

1. NIF y datos de identificación de donante y entidad.
2. Mención de que la entidad está entre las beneficiarias del mecenazgo (artículo 16).
3. Fecha e importe.
4. Destino que dará la entidad a lo donado.
5. Carácter irrevocable de la donación.

## Pasos para un cambio

1. Comprueba la redacción vigente en el BOE. No uses cifras de memoria.
2. Si cambia un porcentaje o un límite, edita solo `NORMATIVA` en `src/js/dominio/deduccion.js`.
3. Si cambia un texto legal, edita solo `menciones()` en `src/js/dominio/certificados.js`: lo usan la página y el PDF.
4. Si cambia el modelo 182, contrasta las posiciones con el diseño de registro de la Agencia Tributaria. Cada registro mide 250.
5. Actualiza las pruebas R4, R5, R7 y R8 y ejecuta `npm test`.
6. Emite un certificado individual y otro anual con los datos ficticios y revisa la impresión y el PDF.

## Reglas que no se rompen

- Un certificado emitido no se modifica: se anula y se emite otro con un número nuevo.
- Sin régimen de la Ley 49/2002 o sin irrevocabilidad confirmada, no se emite.
- El certificado anual no se suma a los individuales de las mismas donaciones.
