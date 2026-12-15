# Requisitos: donaciones con certificado fiscal

## Introducción

Aplicación para que una ONG registre las donaciones en dinero que recibe y emita certificados
válidos para que las personas donantes se deduzcan la donación en el IRPF.

Los criterios de aceptación siguen el formato EARS (CUANDO / SI / MIENTRAS … ENTONCES … DEBERÁ).
Cada uno se cita por su número en el código de las pruebas y en `tasks.md`.

## Glosario

- **Entidad**: la ONG que recibe el dinero y firma los certificados.
- **Donante**: persona física o jurídica que dona.
- **Ejercicio**: año natural.
- **Recurrente**: quien donó en los dos ejercicios anteriores sin reducir el importe.

## Núcleo obligatorio

### Requisito 1. Ficha de la entidad

**Historia:** como responsable de la ONG, quiero guardar los datos de mi entidad una sola vez para que aparezcan en todos los certificados.

1. CUANDO se guarde la ficha, el sistema DEBERÁ exigir denominación, NIF de entidad válido, domicilio, finalidad, firmante y cargo.
2. El sistema DEBERÁ registrar si la entidad está acogida al régimen fiscal de la Ley 49/2002.
3. CUANDO se vuelva a abrir la aplicación, el sistema DEBERÁ conservar la ficha.

### Requisito 2. Alta de donantes

**Historia:** como responsable, quiero registrar a quien dona con los datos que pide Hacienda.

1. El sistema DEBERÁ pedir nombre y apellidos (o razón social), NIF y domicilio fiscal, y nada más.
2. SI el NIF, NIE o NIF de entidad tiene mal el carácter de control, ENTONCES el sistema DEBERÁ rechazarlo con un mensaje junto al campo.
3. SI el NIF ya existe, ENTONCES el sistema DEBERÁ impedir el alta duplicada.
4. SI el tipo de NIF no coincide con el tipo de donante, ENTONCES el sistema DEBERÁ explicarlo.
5. *(Pendiente)* CUANDO se escriba en un buscador de la lista de donantes, el sistema DEBERÁ mostrar solo los nombres que coincidan, sin distinguir tildes ni mayúsculas.

### Requisito 3. Registro de donaciones en dinero

**Historia:** como responsable, quiero apuntar cada donación para tener el registro al día.

1. El sistema DEBERÁ registrar donante, fecha, importe y forma de pago.
2. CUANDO se escriba un importe, el sistema DEBERÁ aceptar el formato español (`1.234,56`) y guardarlo en céntimos enteros.
3. SI la fecha es futura o el importe no es mayor que cero, ENTONCES el sistema DEBERÁ rechazar la donación.
4. El sistema DEBERÁ registrar si la donación es irrevocable y sin contraprestación.
5. *(Pendiente)* CUANDO se elija una forma de pago, el sistema DEBERÁ filtrar la lista y actualizar el total.

### Requisito 4. Certificado individual (artículo 24 de la Ley 49/2002)

**Historia:** como donante, quiero un certificado válido para deducirme la donación.

1. El certificado DEBERÁ contener:
   a) NIF y datos de identificación de donante y entidad;
   b) mención de que la entidad está incluida entre las beneficiarias del mecenazgo del artículo 16;
   c) fecha e importe de la donación;
   d) destino que dará la entidad al importe recibido;
   e) mención del carácter irrevocable de la donación.
2. CUANDO se imprima, el sistema DEBERÁ mostrar solo el certificado, en A4.
3. SI la entidad no está acogida a la Ley 49/2002 o la donación no consta como irrevocable, ENTONCES el sistema NO DEBERÁ emitir el certificado y DEBERÁ explicar el motivo.
4. CUANDO se emita, el sistema DEBERÁ guardar una copia de los datos que no cambie si después se edita la ficha, y NO DEBERÁ duplicar el certificado.
5. SI una donación está certificada, ENTONCES el sistema NO DEBERÁ permitir eliminarla hasta anular el certificado. El número anulado no se reutiliza.

## Mejoras

### Requisito 5. Certificado anual y PDF

1. CUANDO se pida el certificado anual, el sistema DEBERÁ agrupar las donaciones certificables de ese ejercicio y sumar el total.
2. SI hay donaciones nuevas después de emitirlo, ENTONCES el sistema DEBERÁ emitir otro y anular el anterior.
3. CUANDO se descargue en PDF, el contenido DEBERÁ coincidir con la versión imprimible.

### Requisito 6. Donaciones periódicas e histórico

1. El sistema DEBERÁ permitir donaciones mensuales, trimestrales y anuales.
2. CUANDO venza un cobro, el sistema DEBERÁ proponerlo, y NO DEBERÁ registrarlo sin confirmación.
3. El sistema DEBERÁ mostrar por donante el histórico de donaciones y el total de cada año.

## Desafío

### Requisito 7. Simulador del IRPF

1. El sistema DEBERÁ aplicar el 80 % a los primeros 250 € y el 40 % al resto, o el 45 % si el donante es recurrente (artículo 19 de la Ley 49/2002).
2. CUANDO se indique la base liquidable, el sistema DEBERÁ limitar la base de la deducción al 10 %.
3. El sistema DEBERÁ detectar a los donantes recurrentes y calcular cuánto les falta a los que pueden serlo.
4. *(Pendiente)* CUANDO haya donantes a los que les falte dinero para ser recurrentes, el sistema DEBERÁ avisarlo en la lista «Por hacer» de Inicio.

### Requisito 8. Datos para el modelo 182

1. El sistema DEBERÁ generar un borrador con un registro de declarante y uno por donante, de 250 posiciones cada uno, en ISO-8859-1.
2. El sistema DEBERÁ ofrecer los mismos datos en CSV.

## Requisitos transversales

### Requisito 9. Protección de datos

1. El sistema DEBERÁ enlazar el aviso legal y la política de privacidad en todas las páginas.
2. Los formularios que recogen datos personales DEBERÁN mostrar la información básica y una casilla sin marcar. El sistema DEBERÁ guardar la versión aceptada y la fecha.
3. El sistema DEBERÁ permitir exportar y corregir los datos de cada donante.
4. Los listados DEBERÁN mostrar el NIF de las personas parcialmente oculto.
5. CUANDO se pida la supresión, el sistema DEBERÁ borrar los datos o, SI hay donaciones, bloquearlos.

### Requisito 10. Datos ficticios

1. Los datos de demostración DEBERÁN ser inventados y usar rangos de NIF de prueba.

### Requisito 11. Accesibilidad (WCAG 2.1 AA)

1. Toda la aplicación DEBERÁ poder usarse con teclado y con foco visible.
2. El contraste del texto DEBERÁ ser de 4,5:1 o superior.
3. Los campos DEBERÁN tener etiqueta, y los errores DEBERÁN asociarse al campo y resumirse al principio.
4. CUANDO cambie la pantalla, el foco DEBERÁ pasar al título.
5. El sistema DEBERÁ ofrecer alto contraste, lectura fácil, lectura en voz alta y reducción de movimiento.

### Requisito 12. Diseño responsive

1. El sistema DEBERÁ funcionar desde 320 px sin desplazamiento horizontal.
2. Los botones DEBERÁN medir al menos 44 px de alto.
3. En pantallas estrechas, cada fila de las tablas DEBERÁ mostrarse como una ficha.
