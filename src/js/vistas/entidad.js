import { descargar, intro } from '../ui/componentes.js';
import { alEnviar, bloquePrivacidad, campo, casilla, resumenErrores } from '../ui/formularios.js';
import { html } from '../ui/html.js';

/** Carga las personas y donaciones ficticias de data/datos-demo.json. */
export async function cargarDemo({ servicio, avisar, confirmar, ir }) {
  if (servicio.estado.donantes.length && !await confirmar({
    titulo: 'Cargar datos ficticios',
    texto: 'Los datos que hay ahora en este navegador se sustituirán por los de demostración.',
    accion: 'Sustituir los datos',
  })) return;
  try {
    const respuesta = await fetch(new URL('../../../data/datos-demo.json', import.meta.url));
    if (!respuesta.ok) throw new Error(respuesta.status);
    servicio.cargar(await respuesta.json());
    ir('/');
    avisar('Datos ficticios cargados.');
  } catch {
    avisar('No se han podido cargar los datos ficticios. Comprueba que has abierto la aplicación con «npm start».');
  }
}

export function ficha(ctx) {
  const { servicio, avisar, confirmar, ir } = ctx;
  const e = servicio.estado.entidad ?? {};
  return {
    titulo: 'Ficha de la entidad',
    contenido: html`
      <h1>Ficha de la entidad</h1>
      ${intro(
    'Estos datos aparecen en todos los certificados. Los ya emitidos no cambian si editas la ficha.',
    ['Escribe aquí los datos de tu entidad.', 'Estos datos salen en los certificados.'],
  )}
      <form class="formulario papel papel--amarillo">
        ${resumenErrores}
        ${campo({ id: 'denominacion', etiqueta: 'Denominación', valor: e.denominacion, ayuda: 'El nombre completo que figura en los estatutos.' })}
        ${campo({ id: 'nif', etiqueta: 'NIF de la entidad', valor: e.nif, ayuda: 'Para la demo usa uno ficticio, por ejemplo G00000000.', clase: 'campo--corto' })}
        
        <fieldset>
          <legend>Imagen y presentación (opcional)</legend>
          <div class="campo">
            <label for="logo">Logo de la entidad</label>
            <p class="campo__ayuda" id="logo-ayuda">Imagen PNG o JPG, máximo 200 KB. Se mostrará en la página pública de donación.</p>
            <input type="file" id="logo" name="logo" accept="image/png,image/jpeg" aria-describedby="logo-ayuda logo-error">
            <p class="campo__error" id="logo-error" hidden></p>
            ${e.logo ? html`
              <div class="campo__preview">
                <img src="${e.logo.data}" alt="${e.logo.alt}" class="campo__preview-imagen">
                <p>Logo actual: ${e.logo.alt}</p>
                <button type="button" class="boton boton--pequeno" data-quitar-logo>Quitar logo</button>
              </div>
            ` : ''}
          </div>
          <div class="campo" id="campo-logo-alt" ${!e.logo ? 'hidden' : ''}>
            <label for="logoAlt">Texto alternativo del logo</label>
            <p class="campo__ayuda" id="logoAlt-ayuda">Describe el logo para personas que usan lectores de pantalla.</p>
            <input type="text" id="logoAlt" name="logoAlt" value="${e.logo?.alt ?? ''}" aria-describedby="logoAlt-ayuda logoAlt-error">
            <p class="campo__error" id="logoAlt-error" hidden></p>
          </div>
          ${campo({ id: 'mision', etiqueta: 'Misión de la entidad', valor: e.mision, opcional: true, ayuda: 'Breve descripción de la labor que realiza la entidad. Se mostrará en la página pública.' })}
          ${campo({ id: 'contacto', etiqueta: 'Correo de contacto', tipo: 'email', valor: e.contacto, opcional: true, ayuda: 'Se mostrará en la página pública para que las personas donantes puedan contactar.', autocomplete: 'email' })}
        </fieldset>
        
        <fieldset>
          <legend>Régimen fiscal</legend>
          ${casilla({ id: 'acogidaLey49', marcada: e.acogidaLey49, texto: 'La entidad está acogida al régimen fiscal de la Ley 49/2002', ayuda: 'Sin este requisito no se pueden emitir certificados con derecho a deducción.' })}
          ${campo({ id: 'fechaAcogida', etiqueta: 'Fecha de la opción por el régimen', tipo: 'date', valor: e.fechaAcogida, opcional: true, clase: 'campo--corto' })}
          ${campo({ id: 'finalidad', etiqueta: 'A qué se destinan las donaciones', valor: e.finalidad, ayuda: 'Se incluye en el certificado. Por ejemplo: apoyo escolar a menores.' })}
        </fieldset>
        <fieldset>
          <legend>Domicilio</legend>
          ${campo({ id: 'direccion', etiqueta: 'Calle y número', valor: e.direccion })}
          ${campo({ id: 'codigoPostal', etiqueta: 'Código postal', valor: e.codigoPostal, inputmode: 'numeric', clase: 'campo--corto' })}
          ${campo({ id: 'municipio', etiqueta: 'Municipio', valor: e.municipio })}
          ${campo({ id: 'telefono', etiqueta: 'Teléfono de contacto', valor: e.telefono, tipo: 'tel', opcional: true, ayuda: 'Solo se usa en el modelo 182.', clase: 'campo--corto' })}
        </fieldset>
        <fieldset>
          <legend>Quién firma los certificados</legend>
          ${campo({ id: 'representante', etiqueta: 'Nombre y apellidos', valor: e.representante })}
          ${campo({ id: 'cargo', etiqueta: 'Cargo', valor: e.cargo, ayuda: 'Por ejemplo: presidenta o secretario.' })}
        </fieldset>
        ${bloquePrivacidad(e.denominacion || 'La entidad de esta ficha', 'La persona que firma conoce y acepta el uso de sus datos en los certificados.')}
        <div class="acciones"><button class="boton boton--principal">Guardar la ficha</button></div>
      </form>

      <section aria-labelledby="titulo-datos">
        <h2 id="titulo-datos">Datos guardados en este navegador</h2>
        <p>No hay servidor: si borras los datos del navegador, se pierden. Guarda una copia de vez en cuando.</p>
        <div class="acciones">
          <button type="button" class="boton" data-copia>Descargar una copia</button>
          <label class="boton" for="restaurar">Restaurar una copia</label>
          <input class="oculto" type="file" id="restaurar" accept="application/json,.json">
          <button type="button" class="boton" data-demo>Cargar datos ficticios</button>
          <button type="button" class="boton boton--peligro" data-borrar>Borrar todos los datos</button>
        </div>
      </section>`,
    montar(raiz) {
      const formulario = raiz.querySelector('form');
      const inputLogo = raiz.querySelector('#logo');
      const campoLogoAlt = raiz.querySelector('#campo-logo-alt');
      const logoError = raiz.querySelector('#logo-error');
      let logoData = e.logo ? undefined : null; // undefined = conservar, null = sin logo
      
      // Manejar selección de archivo de logo
      inputLogo?.addEventListener('change', async (evento) => {
        const [archivo] = evento.target.files;
        logoError.hidden = true;
        logoError.textContent = '';
        inputLogo.setAttribute('aria-invalid', 'false');
        
        if (!archivo) {
          logoData = e.logo ? undefined : null;
          campoLogoAlt.hidden = !e.logo;
          return;
        }
        
        // Validar tipo
        if (!['image/png', 'image/jpeg'].includes(archivo.type)) {
          logoError.textContent = 'Solo se aceptan imágenes PNG o JPG.';
          logoError.hidden = false;
          inputLogo.setAttribute('aria-invalid', 'true');
          inputLogo.value = '';
          return;
        }
        
        // Validar tamaño
        if (archivo.size > 200 * 1024) {
          logoError.textContent = 'El archivo supera 200 KB. Usa una imagen más pequeña.';
          logoError.hidden = false;
          inputLogo.setAttribute('aria-invalid', 'true');
          inputLogo.value = '';
          return;
        }
        
        // Leer como Data URL
        const reader = new FileReader();
        reader.onload = (e) => {
          logoData = { data: e.target.result, alt: '' };
          campoLogoAlt.hidden = false;
        };
        reader.readAsDataURL(archivo);
      });
      
      // Botón quitar logo
      raiz.querySelector('[data-quitar-logo]')?.addEventListener('click', () => {
        logoData = null;
        raiz.querySelector('.campo__preview').remove();
        campoLogoAlt.hidden = true;
        inputLogo.value = '';
      });
      
      alEnviar(formulario, ({ consentimiento, logoAlt, ...datos }) => {
        // Preparar datos del logo
        if (logoData !== undefined) {
          if (logoData === null) {
            datos.logo = null; // Eliminar logo
          } else if (logoData && logoData.data) {
            datos.logo = { data: logoData.data, alt: logoAlt || '' };
          }
        }
        // Si no se seleccionó archivo pero hay texto alt, actualizar el alt del logo existente
        else if (e.logo && logoAlt && logoAlt !== e.logo.alt) {
          datos.logo = { ...e.logo, alt: logoAlt };
        }
        // Si no se cambió nada del logo, no incluirlo en datos para conservarlo
        else if (logoData === undefined && e.logo) {
          delete datos.logo;
        }
        
        servicio.guardarEntidad(datos, consentimiento);
        ir('/');
        avisar('Ficha guardada.');
      });
      raiz.querySelector('[data-demo]').addEventListener('click', () => cargarDemo(ctx));
      raiz.querySelector('[data-copia]').addEventListener('click', () => {
        descargar(`recibi-copia-${servicio.hoy()}.json`, JSON.stringify(servicio.estado, null, 2), 'application/json');
      });
      raiz.querySelector('#restaurar').addEventListener('change', async (evento) => {
        const [archivo] = evento.target.files;
        if (!archivo) return;
        try {
          servicio.cargar(JSON.parse(await archivo.text()));
          ir('/');
          avisar('Copia restaurada.');
        } catch {
          avisar('Ese archivo no es una copia de Recibí. Los datos no han cambiado.');
        }
      });
      raiz.querySelector('[data-borrar]').addEventListener('click', async () => {
        if (!await confirmar({
          titulo: 'Borrar todos los datos',
          texto: 'Se borrarán la ficha, los donantes, las donaciones y los certificados de este navegador. No se puede deshacer.',
          accion: 'Borrar todo',
        })) return;
        servicio.borrarTodo();
        ir('/');
        avisar('Datos borrados.');
      });
    },
  };
}

