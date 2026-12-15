import { esRecurrente } from '../dominio/deduccion.js';
import { FORMAS_PAGO, PERIODICIDADES, totalesPorEjercicio } from '../dominio/donaciones.js';
import { apellidosYNombre, domicilioCompleto, filtrarDonantes, nombreCompleto } from '../dominio/donantes.js';
import { ejercicioDe, euros, fechaCorta, plural } from '../dominio/formato.js';
import { nifDePrueba, ocultarNif } from '../dominio/nif.js';
import { barras, descargar, intro, tabla, vacio } from '../ui/componentes.js';
import { alEnviar, bloquePrivacidad, campo, resumenErrores } from '../ui/formularios.js';
import { html } from '../ui/html.js';

export function lista({ servicio }) {
  const anio = ejercicioDe(servicio.hoy());
  const todosDonantes = [...servicio.estado.donantes]
    .sort((a, b) => apellidosYNombre(a).localeCompare(apellidosYNombre(b), 'es'));
  return {
    titulo: 'Donantes',
    contenido: html`
      <div class="encabezado"><h1>Donantes</h1><a class="boton boton--principal" href="#/donantes/nuevo">Dar de alta donante</a></div>
      ${intro(
    'Personas y entidades que donan. El NIF se muestra incompleto en los listados para proteger los datos.',
    ['Aquí están las personas que dan dinero.', 'Pulsa un nombre para ver sus donaciones.'],
  )}
      ${todosDonantes.length ? html`
        <div class="campo">
          <label for="buscar-donante">Buscar donante</label>
          <input type="search" id="buscar-donante" placeholder="Escribe un nombre para buscar">
        </div>
        <div aria-live="polite" aria-atomic="true" data-resultado></div>
        <div data-tabla></div>
      ` : vacio('Todavía no hay donantes.', html`<a class="boton" href="#/donantes/nuevo">Dar de alta el primero</a>`)}`,
    montar(raiz) {
      if (!todosDonantes.length) return;
      
      const campoBusqueda = raiz.querySelector('#buscar-donante');
      const zonaResultado = raiz.querySelector('[data-resultado]');
      const zonaTabla = raiz.querySelector('[data-tabla]');
      
      function renderizar(donantes) {
        const hayResultados = donantes.length > 0;
        const textoResultado = campoBusqueda.value.trim()
          ? plural(donantes.length, 'resultado', 'resultados')
          : plural(donantes.length, 'donante', 'donantes');
        
        zonaResultado.textContent = textoResultado;
        
        if (hayResultados) {
          zonaTabla.innerHTML = tabla({
            titulo: textoResultado,
            columnas: [{ texto: 'Nombre' }, { texto: 'NIF' }, { texto: 'Municipio' }, { texto: `Donado en ${anio}`, numero: true }, { texto: 'Situación' }],
            filas: donantes.map((d) => {
              const totales = totalesPorEjercicio(servicio.donacionesDe(d.id));
              return [
                html`<a href="#/donantes/${d.id}">${nombreCompleto(d)}</a>`, ocultarNif(d.nif), d.municipio,
                euros(totales[anio] ?? 0),
                d.bloqueado ? 'Datos bloqueados' : esRecurrente(totales, anio) ? html`<span class="etiqueta">Recurrente</span>` : 'Ocasional',
              ];
            }),
          });
        } else {
          zonaTabla.innerHTML = vacio('No se encontraron donantes con ese nombre.', '');
        }
      }
      
      campoBusqueda.addEventListener('input', () => {
        const donantes = filtrarDonantes(todosDonantes, campoBusqueda.value);
        renderizar(donantes);
      });
      
      renderizar(todosDonantes);
    },
  };
}

export function formulario(ctx, id = null) {
  const { servicio, ir, avisar } = ctx;
  const d = id ? servicio.donante(id) : { tipo: 'fisica' };
  if (!d || d.bloqueado) return noEsta;
  const responsable = servicio.estado.entidad?.denominacion ?? 'La entidad que recibe la donación';
  return {
    titulo: id ? 'Editar donante' : 'Alta de donante',
    contenido: html`
      <p><a href="${id ? `#/donantes/${id}` : '#/donantes'}">Volver</a></p>
      <h1>${id ? `Editar a ${nombreCompleto(d)}` : 'Alta de donante'}</h1>
      ${intro(
    'Solo se piden los datos que exige el certificado fiscal.',
    ['Escribe los datos de la persona que da el dinero.', 'Copia el NIF tal como está en su documento.'],
  )}
      <form class="formulario papel">
        ${resumenErrores}
        <fieldset>
          <legend>Quién dona</legend>
          <div class="opciones">
            <label><input type="radio" name="tipo" value="fisica" ${d.tipo === 'fisica' && html`checked`}> Una persona</label>
            <label><input type="radio" name="tipo" value="juridica" ${d.tipo === 'juridica' && html`checked`}> Una empresa o entidad</label>
          </div>
          <div data-para="fisica">
            ${campo({ id: 'nombre', etiqueta: 'Nombre', valor: d.nombre })}
            ${campo({ id: 'apellidos', etiqueta: 'Apellidos', valor: d.apellidos })}
          </div>
          <div data-para="juridica">${campo({ id: 'razonSocial', etiqueta: 'Razón social', valor: d.razonSocial })}</div>
          ${campo({ id: 'nif', etiqueta: 'NIF', valor: d.nif, ayuda: 'NIF, NIE o NIF de empresa. En la demo, siempre ficticio.', clase: 'campo--corto' })}
          <button type="button" class="boton boton--texto" data-nif>Poner un NIF de prueba</button>
        </fieldset>
        <fieldset>
          <legend>Domicilio fiscal</legend>
          ${campo({ id: 'direccion', etiqueta: 'Calle y número', valor: d.direccion })}
          ${campo({ id: 'codigoPostal', etiqueta: 'Código postal', valor: d.codigoPostal, inputmode: 'numeric', clase: 'campo--corto' })}
          ${campo({ id: 'municipio', etiqueta: 'Municipio', valor: d.municipio })}
        </fieldset>
        ${bloquePrivacidad(responsable, 'La persona donante ha recibido esta información y acepta que se registren sus datos.')}
        <div class="acciones"><button class="boton boton--principal">${id ? 'Guardar los cambios' : 'Dar de alta'}</button></div>
      </form>`,
    montar(raiz) {
      const form = raiz.querySelector('form');
      const tipo = () => form.elements.tipo.value;
      const alternar = () => raiz.querySelectorAll('[data-para]').forEach((bloque) => { bloque.hidden = bloque.dataset.para !== tipo(); });
      form.querySelectorAll('[name=tipo]').forEach((radio) => radio.addEventListener('change', alternar));
      alternar();
      raiz.querySelector('[data-nif]').addEventListener('click', () => {
        const usados = new Set(servicio.estado.donantes.map((x) => x.nif));
        let i = 1;
        while (usados.has(nifDePrueba(tipo(), i)) && i < 99) i += 1;
        form.elements.nif.value = nifDePrueba(tipo(), i);
        form.elements.nif.focus();
      });
      alEnviar(form, ({ consentimiento, ...datos }) => {
        // No conservar el nombre escrito en la opción que no se ha elegido.
        if (datos.tipo === 'juridica') { datos.nombre = ''; datos.apellidos = ''; } else datos.razonSocial = '';
        const guardado = servicio.guardarDonante(datos, consentimiento, id);
        ir(`/donantes/${guardado.id}`);
        avisar(id ? 'Cambios guardados.' : 'Donante dado de alta.');
      });
    },
  };
}

const noEsta = {
  titulo: 'Donante no disponible',
  contenido: html`<h1>Este donante no está disponible</h1><p>Puede que se haya borrado o que sus datos estén bloqueados. <a href="#/donantes">Ver todos los donantes</a></p>`,
};

export function ficha(ctx, id) {
  const { servicio, ir, avisar, confirmar, refrescar } = ctx;
  const d = servicio.donante(id);
  if (!d) return noEsta;
  const donaciones = servicio.donacionesDe(id);
  const totales = totalesPorEjercicio(donaciones);
  const anios = Object.keys(totales).map(Number).sort((a, b) => b - a);
  const planes = servicio.estado.planes.filter((p) => p.donanteId === id && p.activo);
  const certificados = servicio.estado.certificados.filter((c) => c.donanteId === id).reverse();

  return {
    titulo: nombreCompleto(d),
    contenido: html`
      <p><a href="#/donantes">Todos los donantes</a></p>
      <div class="encabezado">
        <h1>${nombreCompleto(d)}</h1>
        ${!d.bloqueado && html`<a class="boton boton--principal" href="#/donaciones/nueva/${id}">Registrar donación</a>`}
      </div>
      ${d.bloqueado && html`<p class="nota">Datos bloqueados a petición de la persona. Se conservan solo por obligación fiscal y no admiten donaciones nuevas.</p>`}
      <dl class="datos">
        <div><dt>NIF</dt><dd>${d.bloqueado ? ocultarNif(d.nif) : d.nif}</dd></div>
        <div><dt>Domicilio fiscal</dt><dd>${d.bloqueado ? 'Oculto' : domicilioCompleto(d)}</dd></div>
        <div><dt>Privacidad</dt><dd>Versión ${d.consentimiento.version}, aceptada el ${fechaCorta(d.consentimiento.fecha)}</dd></div>
      </dl>

      <h2>Histórico de donaciones</h2>
      ${donaciones.length ? html`
        ${anios.length > 0 && barras({ titulo: 'Total donado cada año', datos: anios.map((a) => ({ etiqueta: a, valor: totales[a], texto: euros(totales[a]) })) })}
        ${!d.bloqueado && anios.length > 0 && html`<div class="acciones">${anios.map((a) => html`<button type="button" class="boton" data-anual="${a}">Certificado anual de ${a}</button>`)}</div>`}
        ${tabla({
    titulo: plural(donaciones.length, 'donación', 'donaciones'),
    columnas: [{ texto: 'Fecha' }, { texto: 'Forma de pago' }, { texto: 'Importe', numero: true }],
    filas: donaciones.map((x) => [fechaCorta(x.fecha), FORMAS_PAGO[x.formaPago], euros(x.importe)]),
  })}` : vacio('Aún no ha hecho donaciones.')}

      ${planes.length > 0 && html`<h2>Donaciones periódicas</h2>
        <ul>${planes.map((p) => html`<li>${euros(p.importe)}, ${PERIODICIDADES[p.periodicidad].nombre.toLowerCase()}, desde el ${fechaCorta(p.inicio)}</li>`)}</ul>`}

      ${certificados.length > 0 && html`<h2>Certificados</h2>
        <ul>${certificados.map((c) => html`<li><a href="#/certificados/${c.id}">${c.numero}, ${c.tipo === 'anual' ? `anual de ${c.ejercicio}` : 'individual'}, ${euros(c.total)}</a>${c.estado === 'anulado' && ' (anulado)'}</li>`)}</ul>`}

      <h2>Sus derechos sobre los datos</h2>
      <p>Entrega una copia, corrige errores o borra los datos cuando la persona lo pida.</p>
      <div class="acciones">
        <button type="button" class="boton" data-exportar>Exportar sus datos</button>
        ${!d.bloqueado && html`<a class="boton" href="#/donantes/${id}/editar">Corregir sus datos</a>
        <button type="button" class="boton boton--peligro" data-suprimir>${donaciones.length || certificados.length ? 'Bloquear sus datos' : 'Borrar sus datos'}</button>`}
      </div>`,
    montar(raiz) {
      raiz.querySelectorAll('[data-anual]').forEach((boton) => boton.addEventListener('click', () => {
        try {
          const c = servicio.emitirAnual(id, Number(boton.dataset.anual));
          ir(`/certificados/${c.id}`);
        } catch (error) { avisar(error.message); }
      }));
      raiz.querySelector('[data-exportar]').addEventListener('click', () => {
        descargar(`datos-${id}.json`, JSON.stringify(servicio.exportarDonante(id), null, 2), 'application/json');
        avisar('Copia de los datos descargada.');
      });
      raiz.querySelector('[data-suprimir]')?.addEventListener('click', async () => {
        const conserva = donaciones.length || certificados.length;
        if (!await confirmar({
          titulo: conserva ? 'Bloquear los datos' : 'Borrar los datos',
          texto: conserva
            ? 'Como hay donaciones, la ley obliga a conservar los datos fiscales. Quedarán ocultos, sin donaciones nuevas y sin cobros periódicos.'
            : 'Se borrarán todos los datos de esta persona. No se puede deshacer.',
          accion: conserva ? 'Bloquear' : 'Borrar',
        })) return;
        if (servicio.suprimirDonante(id) === 'borrado') ir('/donantes');
        else refrescar();
        avisar(conserva ? 'Datos bloqueados.' : 'Datos borrados.');
      });
    },
  };
}
