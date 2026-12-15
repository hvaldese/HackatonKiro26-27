import { FORMAS_PAGO } from '../dominio/donaciones.js';
import { aCentimos } from '../dominio/formato.js';
import { ErrorValidacion } from '../datos/servicio.js';
import { hojaCertificado } from '../ui/certificado.js';
import { intro } from '../ui/componentes.js';
import { alEnviar, bloquePrivacidad, campo, casilla, desplegable, resumenErrores } from '../ui/formularios.js';
import { html } from '../ui/html.js';
import { descargarPdf } from '../ui/pdf.js';

export function donar(ctx) {
  const { servicio, avisar } = ctx;
  const { entidad } = servicio.estado;
  
  // Verificar que la entidad está configurada
  if (!entidad) {
    return {
      titulo: 'Donar',
      contenido: html`
        <h1>Página de donación pública</h1>
        ${intro(
          'La página de donación pública aún no está disponible. Primero hay que configurar la entidad.',
          ['Esta página sirve para que las personas donen a tu entidad.', 'Primero hay que rellenar los datos de la entidad.'],
        )}
        <div class="acciones">
          <a class="boton boton--principal" href="#/entidad">Configurar la entidad</a>
        </div>`,
    };
  }
  
  if (!entidad.acogidaLey49) {
    return {
      titulo: 'Donar',
      contenido: html`
        <h1>Página de donación pública</h1>
        ${intro(
          'Para emitir certificados fiscales, la entidad debe estar acogida al régimen de la Ley 49/2002.',
          ['Esta página sirve para que las personas donen a tu entidad.', 'La entidad tiene que estar acogida a la ley fiscal para poder emitir certificados.'],
        )}
        <div class="acciones">
          <a class="boton boton--principal" href="#/entidad">Completar la ficha de la entidad</a>
        </div>`,
    };
  }
  
  return {
    titulo: 'Donar',
    contenido: html`
      <div id="contenido-inicial">
        <h1>Donar a ${entidad.denominacion}</h1>
        
        ${entidad.logo && html`
          <div class="donar__logo">
            <img src="${entidad.logo.data}" alt="${entidad.logo.alt}">
          </div>
        `}
        
        ${entidad.mision && html`
          <div class="texto">
            <p><strong>Nuestra misión:</strong> ${entidad.mision}</p>
          </div>
        `}
        
        ${intro(
          'Gracias por tu donación. Recibirás un certificado fiscal para deducir en tu declaración de la renta.',
          ['Muchas gracias por tu donación.', 'Te damos un papel para pagar menos impuestos.'],
        )}
        
        <div class="nota" role="note">
          <p><strong>⚠️ Pago simulado: no se cobra nada.</strong></p>
          <p>Esta es una versión de demostración. No se realiza ningún cargo real.</p>
        </div>
        
        ${entidad.contacto && html`
          <div class="texto donar__contacto">
            <p><strong>¿Tienes dudas?</strong> Contacta con nosotros en <a href="mailto:${entidad.contacto}">${entidad.contacto}</a></p>
          </div>
        `}
      </div>
      
      <div id="formulario-donacion">
        <form class="formulario papel">
          ${resumenErrores}
          
          <fieldset>
            <legend>Quién dona</legend>
            <div class="opciones">
              <label><input type="radio" name="tipo" value="fisica" checked> Una persona</label>
              <label><input type="radio" name="tipo" value="juridica"> Una empresa o entidad</label>
            </div>
            <div data-para="fisica">
              ${campo({ id: 'nombre', etiqueta: 'Nombre', ayuda: 'Tu nombre de pila.', autocomplete: 'given-name' })}
              ${campo({ id: 'apellidos', etiqueta: 'Apellidos', ayuda: 'Tus apellidos completos.', autocomplete: 'family-name' })}
            </div>
            <div data-para="juridica">${campo({ id: 'razonSocial', etiqueta: 'Razón social', ayuda: 'Nombre completo de la entidad.' })}</div>
            ${campo({ id: 'nif', etiqueta: 'NIF', ayuda: 'Para la demo, usa uno ficticio.', clase: 'campo--corto', autocomplete: 'off' })}
          </fieldset>
          
          <fieldset>
            <legend>Domicilio fiscal</legend>
            ${campo({ id: 'direccion', etiqueta: 'Calle y número', autocomplete: 'street-address' })}
            ${campo({ id: 'codigoPostal', etiqueta: 'Código postal', inputmode: 'numeric', clase: 'campo--corto', autocomplete: 'postal-code' })}
            ${campo({ id: 'municipio', etiqueta: 'Municipio', autocomplete: 'address-level2' })}
          </fieldset>
          
          <fieldset>
            <legend>Donación</legend>
            ${campo({ id: 'importe', etiqueta: 'Importe', ayuda: 'Cantidad en euros. Por ejemplo: 50 o 1.250,75', inputmode: 'decimal', clase: 'campo--corto' })}
            ${desplegable({ 
              id: 'formaPago', 
              etiqueta: 'Forma de pago', 
              opciones: Object.entries(FORMAS_PAGO),
              ayuda: 'Cómo realizas el pago (simulado).',
            })}
          </fieldset>
          
          <fieldset>
            <legend>Consentimientos obligatorios</legend>
            ${casilla({ 
              id: 'irrevocable', 
              texto: 'Confirmo que esta donación es irrevocable y no conlleva ninguna contraprestación', 
              ayuda: 'Para deducir en IRPF, la donación debe ser irrevocable y gratuita (Ley 49/2002).',
            })}
          </fieldset>
          
          ${bloquePrivacidad(entidad.denominacion, 'He leído y acepto el tratamiento de mis datos personales para la emisión del certificado y el cumplimiento de las obligaciones fiscales.')}
          
          <div class="acciones">
            <button class="boton boton--principal">Donar ahora (simulado)</button>
          </div>
        </form>
      </div>
      
      <div id="confirmacion-donacion" hidden>
        <!-- El certificado se mostrará aquí tras donar -->
      </div>
    `,
    montar(raiz) {
      const formulario = raiz.querySelector('form');
      const contenedorFormulario = raiz.querySelector('#formulario-donacion');
      const contenedorConfirmacion = raiz.querySelector('#confirmacion-donacion');
      const contenidoInicial = raiz.querySelector('#contenido-inicial');
      const camposFisica = raiz.querySelector('[data-para="fisica"]');
      const camposJuridica = raiz.querySelector('[data-para="juridica"]');
      const radioTipo = raiz.querySelectorAll('input[name="tipo"]');
      
      // Manejar cambio de tipo de donante
      const alternar = () => {
        const esFisica = raiz.querySelector('input[name="tipo"]:checked').value === 'fisica';
        camposFisica.hidden = !esFisica;
        camposJuridica.hidden = esFisica;
      };
      radioTipo.forEach((radio) => radio.addEventListener('change', alternar));
      alternar();
      
      alEnviar(formulario, (datos) => {
        // Preparar datos según el tipo
        const donante = {
          tipo: datos.tipo,
          nif: datos.nif,
          direccion: datos.direccion,
          codigoPostal: datos.codigoPostal,
          municipio: datos.municipio,
        };
        
        if (datos.tipo === 'fisica') {
          donante.nombre = datos.nombre;
          donante.apellidos = datos.apellidos;
        } else {
          donante.razonSocial = datos.razonSocial;
        }
        
        // Convertir importe usando aCentimos
        const importe = aCentimos(datos.importe);
        if (importe === null) {
          throw new ErrorValidacion({ importe: 'Escribe un importe válido, por ejemplo 50 o 1.250,75' });
        }
        
        const donacion = {
          importe,
          formaPago: datos.formaPago,
          fecha: servicio.hoy(),
        };
        
        // Realizar la donación
        const resultado = servicio.donarPublicamente({
          donante,
          donacion,
          consentimientoIrrevocable: datos.irrevocable,
          consentimientoDatos: datos.consentimiento,
        });
        
        // Ocultar contenido inicial
        contenidoInicial.hidden = true;
        contenedorFormulario.hidden = true;
        contenedorConfirmacion.hidden = false;
        
        // Mostrar el certificado
        contenedorConfirmacion.innerHTML = html`
          <div role="alert" class="nota no-imprimir">
            <h2 tabindex="-1" id="titulo-confirmacion">✓ Donación completada</h2>
            <p>Gracias por tu donación. Aquí tienes tu certificado fiscal:</p>
          </div>
          
          <div class="pila">
            ${hojaCertificado(resultado.certificado)}
          </div>
          
          <div class="acciones no-imprimir">
            <button class="boton boton--principal" data-imprimir>Imprimir certificado</button>
            <button class="boton" data-descargar-pdf>Descargar PDF</button>
            <a class="boton" href="#/">Volver al inicio</a>
          </div>
        `;
        
        // Scroll al principio
        window.scrollTo({ top: 0, behavior: 'smooth' });
        
        // Enfocar el título de confirmación
        contenedorConfirmacion.querySelector('#titulo-confirmacion').focus();
        
        // Configurar botones
        contenedorConfirmacion.querySelector('[data-imprimir]').addEventListener('click', () => {
          window.print();
        });
        
        contenedorConfirmacion.querySelector('[data-descargar-pdf]').addEventListener('click', async () => {
          await descargarPdf(resultado.certificado);
          avisar('Certificado descargado.');
        });
      });
    },
  };
}
