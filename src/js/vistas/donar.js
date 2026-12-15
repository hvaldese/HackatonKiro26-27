import { FORMAS_PAGO } from '../dominio/donaciones.js';
import { hojaCertificado } from '../ui/certificado.js';
import { intro } from '../ui/componentes.js';
import { alEnviar, campo, casilla, desplegable, resumenErrores } from '../ui/formularios.js';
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
      <h1>Donar a ${entidad.denominacion}</h1>
      
      ${entidad.logo && html`
        <div style="margin-bottom: 2rem;">
          <img src="${entidad.logo.data}" alt="${entidad.logo.alt}" style="max-width: 300px; max-height: 150px;">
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
      
      <div id="formulario-donacion">
        <form class="formulario papel papel--amarillo">
          ${resumenErrores}
          
          <fieldset>
            <legend>Datos personales</legend>
            <div class="campo">
              <label for="tipo-donante">Tipo de donante</label>
              <div class="opciones" role="radiogroup" aria-labelledby="tipo-donante-label">
                <label><input type="radio" name="tipo" value="fisica" checked> Persona física</label>
                <label><input type="radio" name="tipo" value="juridica"> Entidad jurídica</label>
              </div>
            </div>
            
            <div id="campos-fisica">
              ${campo({ id: 'nombre', etiqueta: 'Nombre', ayuda: 'Tu nombre de pila.', autocomplete: 'given-name' })}
              ${campo({ id: 'apellidos', etiqueta: 'Apellidos', ayuda: 'Tus apellidos completos.', autocomplete: 'family-name' })}
            </div>
            
            <div id="campos-juridica" hidden>
              ${campo({ id: 'razonSocial', etiqueta: 'Razón social', ayuda: 'Nombre completo de la entidad.' })}
            </div>
            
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
            ${campo({ id: 'importe', etiqueta: 'Importe', tipo: 'number', ayuda: 'Cantidad en euros. Por ejemplo: 50', inputmode: 'decimal', clase: 'campo--corto' })}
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
              id: 'consentimientoIrrevocable', 
              texto: 'Confirmo que esta donación es irrevocable y no conlleva ninguna contraprestación', 
              ayuda: 'Para deducir en IRPF, la donación debe ser irrevocable y gratuita (Ley 49/2002).',
            })}
            ${casilla({ 
              id: 'consentimientoDatos', 
              texto: 'He leído y acepto el tratamiento de mis datos personales para la emisión del certificado y el cumplimiento de las obligaciones fiscales', 
              ayuda: 'La entidad guardará tus datos para emitir el certificado y presentar el modelo 182 en Hacienda.',
            })}
          </fieldset>
          
          <div class="acciones">
            <button class="boton boton--principal">Donar ahora (simulado)</button>
          </div>
        </form>
      </div>
      
      <div id="confirmacion-donacion" hidden>
        <!-- El certificado se mostrará aquí tras donar -->
      </div>
      
      ${entidad.contacto && html`
        <div class="texto" style="margin-top: 3rem;">
          <p><strong>¿Tienes dudas?</strong> Contacta con nosotros en <a href="mailto:${entidad.contacto}">${entidad.contacto}</a></p>
        </div>
      `}
    `,
    montar(raiz) {
      const formulario = raiz.querySelector('form');
      const contenedorFormulario = raiz.querySelector('#formulario-donacion');
      const contenedorConfirmacion = raiz.querySelector('#confirmacion-donacion');
      const camposFisica = raiz.querySelector('#campos-fisica');
      const camposJuridica = raiz.querySelector('#campos-juridica');
      const radioTipo = raiz.querySelectorAll('input[name="tipo"]');
      
      // Manejar cambio de tipo de donante
      radioTipo.forEach((radio) => {
        radio.addEventListener('change', () => {
          const esFisica = raiz.querySelector('input[name="tipo"]:checked').value === 'fisica';
          camposFisica.hidden = !esFisica;
          camposJuridica.hidden = esFisica;
        });
      });
      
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
        
        const donacion = {
          importe: Math.round(parseFloat(datos.importe) * 100), // Convertir a céntimos
          formaPago: datos.formaPago,
          fecha: servicio.hoy(),
        };
        
        // Realizar la donación
        const resultado = servicio.donarPublicamente({
          donante,
          donacion,
          consentimientoIrrevocable: datos.consentimientoIrrevocable,
          consentimientoDatos: datos.consentimientoDatos,
        });
        
        // Mostrar el certificado
        contenedorFormulario.hidden = true;
        contenedorConfirmacion.hidden = false;
        contenedorConfirmacion.innerHTML = html`
          <div role="alert" class="nota" style="margin-bottom: 2rem;">
            <h2 style="margin-top: 0;">✓ Donación completada</h2>
            <p>Gracias por tu donación. Aquí tienes tu certificado fiscal:</p>
          </div>
          
          <div class="pila" style="margin-bottom: 2rem;">
            ${hojaCertificado(resultado.certificado)}
          </div>
          
          <div class="acciones">
            <button class="boton boton--principal" data-imprimir>Imprimir certificado</button>
            <button class="boton" data-descargar-pdf>Descargar PDF</button>
            <a class="boton" href="#/">Volver al inicio</a>
          </div>
        `;
        
        // Scroll al principio
        window.scrollTo({ top: 0, behavior: 'smooth' });
        
        // Enfocar el título de confirmación
        contenedorConfirmacion.querySelector('h2').focus();
        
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
