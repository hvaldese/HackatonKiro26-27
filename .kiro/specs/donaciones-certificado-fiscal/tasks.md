# Plan de implementación

- [x] 1. Reglas básicas
  - [x] 1.1 Validar NIF, NIE y NIF de entidad en `dominio/nif.js` — _Requisitos: 1.1, 2.2, 9.4_
  - [x] 1.2 Importes en céntimos y fechas en `dominio/formato.js` — _Requisitos: 3.2_
- [x] 2. Donantes y entidad: `dominio/donantes.js` — _Requisitos: 1.1, 1.2, 2.1, 2.3, 2.4_
- [x] 3. Donaciones puntuales y periódicas: `dominio/donaciones.js` — _Requisitos: 3.1, 3.3, 3.4, 6.1, 6.2_
- [x] 4. Certificados: `dominio/certificados.js` — _Requisitos: 4.1, 4.3, 4.4, 4.5, 5.1_
- [x] 5. Almacén y operaciones: `datos/almacen.js`, `datos/servicio.js` — _Requisitos: 1.3, 4.5, 5.2, 9.2, 9.3, 9.5_
- [x] 6. Deducción y modelo 182: `dominio/deduccion.js`, `dominio/modelo182.js` — _Requisitos: 7.1, 7.2, 7.3, 8.1, 8.2_
- [x] 7. Datos ficticios: `scripts/generar-datos.mjs` — _Requisitos: 10.1_
- [x] 8. Componentes accesibles: `ui/` — _Requisitos: 11.1 a 11.5, 12.1 a 12.3_
- [x] 9. Pantallas: `vistas/` — _Requisitos: 1 a 9_
- [x] 10. Impresión y PDF: `css/certificado.css`, `ui/pdf.js` — _Requisitos: 4.2, 5.3_
- [x] 11. Pruebas automáticas: `tests/` — _Requisitos: 1 a 8, 9.2, 9.4, 9.5, 10.1_
- [ ] 12. Ampliaciones
  - [ ] 12.1 Buscador en la lista de donantes, con su prueba — _Requisitos: 2.5_
  - [ ] 12.2 Filtro por forma de pago en la lista de donaciones, con su prueba — _Requisitos: 3.5_
  - [ ] 12.3 Aviso en Inicio de donantes a punto de ser recurrentes — _Requisitos: 7.4_
  - [ ] 12.4 Recorrido completo con un lector de pantalla (Narrador o NVDA) y anotar el resultado en el README — _Requisitos: 11_
