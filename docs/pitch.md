# Guion del pitch (3 minutos)

Antes de empezar: aplicación abierta, datos ficticios cargados y una segunda ventana estrecha para la vista móvil.

## 1. A quién ayuda y qué problema resuelve (40 s)

> Pensad en una asociación pequeña que lleva un comedor escolar. Quien apunta las donaciones es una voluntaria, por la tarde, con una hoja de cálculo. En enero tiene que hacer los certificados uno a uno. Si le falta una frase que exige la ley, la persona que donó puede perder la deducción.
>
> Recibí hace ese trabajo: apuntas la donación y tienes el certificado.

## 2. Demo (80 s)

1. **Inicio.** «Esto es lo que se ha recibido este año y esto lo que falta por hacer».
2. **Donaciones > Registrar donación.** Elige a Lucía, 50 €, Bizum y marca que es irrevocable.
3. **Emitir certificado.** Señala los puntos del artículo 24: los dos NIF, el mecenazgo, la fecha y el importe, y el carácter irrevocable. Pulsa **Descargar PDF**.
4. **Simulador.** Elige a Lucía y calcula. «Es donante recurrente: deduce el 45 % de lo que pasa de 250 €».
5. **Vista móvil.** Enseña la lista como fichas y activa **Lectura fácil**.

## 3. Cómo se ha construido (35 s)

> Partimos de las especificaciones: doce requisitos, un diseño y una lista de tareas. Cada prueba lleva el número del requisito que comprueba. Las reglas fiscales están separadas de las pantallas, así que si cambia la ley se toca un solo sitio.

Cuenta aquí **lo que has hecho tú en Kiro**: qué tarea pediste, qué generó y qué corregiste.

## 4. Impacto (25 s)

> Menos horas de papeleo y más para el comedor. Y como avisa de quién está a punto de ser donante recurrente, ayuda a conservar a quienes ya colaboran. Funciona sin instalar nada y los datos no salen del equipo.

# Preguntas probables del jurado

**¿Son válidos los certificados?** Llevan el contenido del artículo 24. Para que tengan efecto, la entidad debe estar acogida de verdad a la Ley 49/2002 y firmarlos.

**¿Dónde están los datos?** En el navegador (`localStorage`). No hay servidor.

**¿Qué haría falta para usarlo de verdad?** Un servidor con usuarios, cifrado y copias de seguridad. En AWS: la web en S3 con CloudFront, usuarios con Cognito, API Gateway y Lambda para las operaciones, y DynamoDB cifrada con KMS.

**¿Por qué céntimos?** Porque con decimales el ordenador comete errores de redondeo: `0,1 + 0,2` no da exactamente `0,3`.

**¿Quién es donante recurrente?** Quien donó los dos años anteriores a la misma entidad y no ha bajado el importe de un año a otro.

**¿Por qué no borráis a un donante que lo pide?** Si ha donado, hay que conservar los datos fiscales. Se bloquean: quedan ocultos y sin uso.
