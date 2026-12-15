---
inclusion: always
---
# Protección de datos

- Pedir solo lo que exige el certificado: nombre, NIF y domicilio. No añadir correo, teléfono ni cuenta bancaria del donante.
- Formularios con datos personales: `bloquePrivacidad()` y casilla sin marcar. Guardar versión y fecha.
- NIF de personas en listados: siempre con `ocultarNif()`.
- Si cambia la política de privacidad, subir `VERSION_PRIVACIDAD` en `datos/servicio.js`.
- Datos de ejemplo: solo inventados, con `nifDePrueba()`. Nunca nombres ni NIF reales.
