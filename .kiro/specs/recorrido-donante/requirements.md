# Requirements Document

## Introduction

Funcionalidad para que las personas puedan donar directamente desde una página pública y para que la entidad muestre su impacto. Amplía la aplicación existente con un recorrido completo para donantes y visualización de estadísticas para la ONG.

Los criterios de aceptación siguen el formato EARS (CUANDO / SI / MIENTRAS … ENTONCES … DEBERÁ).
Esta especificación continúa la numeración desde el requisito 13.

## Glossary

- **Entidad**: la ONG que recibe el dinero y firma los certificados.
- **Donante**: persona física o jurídica que dona.
- **Ejercicio**: año natural.
- **Recorrente**: quien donó en los dos ejercicios anteriores sin reducir el importe.
- **Logo**: imagen que identifica a la entidad (PNG o JPG).
- **Misión**: descripción breve del propósito de la entidad.

## Requirements

### Requisito 13. La ONG se da a conocer

**Historia:** como responsable de la ONG, quiero añadir logo, misión y contacto a la ficha de la entidad para que las personas donantes conozcan mejor la organización.

#### Acceptance Criteria

1. EL Sistema DEBERÁ permitir añadir un logo en formato PNG o JPG a la ficha de la entidad.
2. SI el logo supera 200 KB, ENTONCES EL Sistema DEBERÁ rechazarlo con un mensaje explicativo.
3. CUANDO se suba un logo, EL Sistema DEBERÁ exigir un texto alternativo descriptivo.
4. EL Sistema DEBERÁ permitir añadir la misión de la entidad como texto libre.
5. EL Sistema DEBERÁ permitir añadir un correo electrónico de contacto.
6. SI el correo no tiene formato válido, ENTONCES EL Sistema DEBERÁ rechazarlo.
7. EL Sistema DEBERÁ mantener compatibilidad con fichas existentes que no tienen estos campos.

### Requisito 14. La persona dona

**Historia:** como persona que quiere donar, quiero hacer mi donación desde una página pública para recibir inmediatamente mi certificado fiscal.

#### Acceptance Criteria

1. EL Sistema DEBERÁ proporcionar una página pública en #/donar accesible sin identificación.
2. CUANDO se acceda a #/donar, EL Sistema DEBERÁ mostrar el logo, la misión y el contacto de la entidad SI están configurados.
3. EL Sistema DEBERÁ solicitar nombre y apellidos (o razón social), NIF, domicilio fiscal, importe y forma de pago.
4. CUANDO se solicite la forma de pago, EL Sistema DEBERÁ mostrar el texto "Pago simulado: no se cobra nada" y NO DEBERÁ pedir datos de tarjeta ni cuenta bancaria.
5. EL Sistema DEBERÁ exigir que se marque que la donación es irrevocable y sin contraprestación.
6. EL Sistema DEBERÁ exigir marcar el consentimiento de protección de datos con la información básica del RGPD.
7. SI el NIF ya existe en el sistema y el nombre y el domicilio coinciden sin distinguir tildes ni mayúsculas, ENTONCES EL Sistema DEBERÁ añadir la donación a esa ficha de donante.
8. SI el NIF ya existe pero el nombre o el domicilio NO coinciden, o el donante está bloqueado, ENTONCES EL Sistema DEBERÁ rechazar la donación con un mensaje genérico sin mostrar ningún dato del donante guardado.
9. CUANDO se complete la donación, EL Sistema DEBERÁ generar el certificado con el domicilio escrito por la persona donante en esta donación.
10. CUANDO se complete la donación, EL Sistema DEBERÁ mostrar el certificado individual de forma inmediata.
11. EL Sistema DEBERÁ permitir imprimir o descargar en PDF el certificado desde la página de confirmación.
12. SI la entidad no está configurada o no cumple requisitos para emitir certificados, ENTONCES EL Sistema DEBERÁ informar antes de permitir donar.

### Requisito 15. La ONG ve su impacto

**Historia:** como responsable de la ONG, quiero ver estadísticas de las donaciones para conocer el impacto de nuestra labor.

#### Acceptance Criteria

1. EL Sistema DEBERÁ proporcionar una página #/impacto con estadísticas del ejercicio actual.
2. EL Sistema DEBERÁ mostrar el total de donaciones del año actual en euros.
3. CUANDO existan donaciones del ejercicio anterior, EL Sistema DEBERÁ mostrar la comparación con el año anterior indicando el incremento o decremento en porcentaje y en euros.
4. EL Sistema DEBERÁ mostrar el número total de donantes diferentes del ejercicio actual.
5. EL Sistema DEBERÁ calcular y mostrar la donación media del ejercicio actual.
6. EL Sistema DEBERÁ mostrar cuántos donantes son recurrentes en el ejercicio actual.
7. EL Sistema DEBERÁ mostrar la evolución de donaciones mes a mes del ejercicio actual.
8. CUANDO se muestre la evolución mensual, EL Sistema DEBERÁ presentar las cifras en texto además de en representación gráfica.
9. SI no hay donaciones en el ejercicio actual, ENTONCES EL Sistema DEBERÁ mostrar un mensaje explicativo en lugar de estadísticas vacías.
10. EL Sistema DEBERÁ cumplir WCAG 2.1 AA en todas las visualizaciones de estadísticas.
