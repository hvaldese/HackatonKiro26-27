import { FORMAS_PAGO, formaPagoEnFrase, PERIODICIDADES, sumar } from '../dominio/donaciones.js';
import { apellidosYNombre, nombreCompleto } from '../dominio/donantes.js';
import { aCentimos, ejercicioDe, euros, fechaCorta, plural } from '../dominio/formato.js';
import { intro, tabla, vacio } from '../ui/componentes.js';
import { alEnviar, campo, casilla, desplegable, resumenErrores } from '../ui/formularios.js';
import { html } from '../ui/html.js';

let filtro = null; // ejercicio elegido; se recuerda mientras la página está abierta

const opcionesDonantes = (servicio) => servicio.estado.donantes
  .filter((d) => !d.bloqueado)
  .sort((a, b) => apellidosYNombre(a).localeCompare(apellidosYNombre(b), 'es'))
  .map((d) => [d.id, nombreCompleto(d)]);

const irrevocable = casilla({
  id: 'irrevocable',
  texto: 'Es irrevocable y se hace sin recibir nada a cambio',
  ayuda: 'Es un requisito para certificarla. Puedes confirmarlo más tarde.',
});
const notaPrivacidad = html`<p class="campo__ayuda">Se usan los datos que la persona ya aceptó al darse de alta, solo para gestionar su donación. <a href="#/privacidad">Política de privacidad</a>.</p>`;

const sinDonantes = html`<h1>Registrar donación</h1>${vacio('Antes de registrar una donación, da de alta a quien la hace.', html`<a class="boton boton--principal" href="#/donantes/nuevo">Dar de alta donante</a>`)}`;

export function lista(ctx) {
  const { servicio, ir, avisar, confirmar, refrescar } = ctx;
  const { donaciones, planes } = servicio.estado;
  const anios = [...new Set(donaciones.map((d) => ejercicioDe(d.fecha)))].sort((a, b) => b - a);
  const anio = anios.includes(filtro) ? filtro : anios[0];
  const visibles = donaciones.filter((d) => ejercicioDe(d.fecha) === anio).sort((a, b) => b.fecha.localeCompare(a.fecha));
  const activos = planes.filter((p) => p.activo);

  const acciones = (d) => {
    const c = servicio.certificadoDe(d.id);
    const nombre = `de ${nombreCompleto(servicio.donante(d.donanteId))} del ${fechaCorta(d.fecha)}`;
    const oculto = html`<span class="oculto"> ${nombre}</span>`;
    if (c) return html`<a class="boton boton--pequeno" href="#/certificados/${c.id}">Ver certificado${oculto}</a>`;
    return html`
      ${d.irrevocable
    ? html`<button type="button" class="boton boton--pequeno" data-emitir="${d.id}">Emitir certificado${oculto}</button>`
    : html`<button type="button" class="boton boton--pequeno" data-confirmar="${d.id}">Confirmar que es irrevocable${oculto}</button>`}
      <button type="button" class="boton boton--pequeno" data-eliminar="${d.id}">Eliminar${oculto}</button>`;
  };

  return {
    titulo: 'Donaciones',
    contenido: html`
      <div class="encabezado"><h1>Donaciones</h1><a class="boton boton--principal" href="#/donaciones/nueva">Registrar donación</a></div>
      ${intro(
    'Dinero recibido, por ejercicio. Desde aquí puedes emitir el certificado de cada donación.',
    ['Aquí ves el dinero que ha llegado.', 'Pulsa «Emitir certificado» para hacer el papel de la donación.'],
  )}
      ${donaciones.length ? html`
        ${desplegable({ id: 'ejercicio', etiqueta: 'Ejercicio', valor: anio, vacio: null, opciones: anios.map((a) => [a, a]) })}
        ${tabla({
    titulo: `${plural(visibles.length, 'donación', 'donaciones')} en ${anio}, ${euros(sumar(visibles))} en total`,
    columnas: [{ texto: 'Fecha' }, { texto: 'Donante' }, { texto: 'Forma de pago' }, { texto: 'Importe', numero: true }, { texto: 'Acciones', acciones: true }],
    filas: visibles.map((d) => [
      fechaCorta(d.fecha),
      html`<a href="#/donantes/${d.donanteId}">${nombreCompleto(servicio.donante(d.donanteId))}</a>`,
      FORMAS_PAGO[d.formaPago], euros(d.importe), acciones(d),
    ]),
  })}` : vacio('Todavía no hay donaciones.', html`<a class="boton" href="#/donaciones/nueva">Registrar la primera</a>`)}

      <div class="encabezado encabezado--seccion"><h2>Donaciones periódicas</h2><a class="boton" href="#/donaciones/periodica">Añadir una periódica</a></div>
      <p>Cuando vence un cobro, comprueba que el dinero ha llegado y regístralo.</p>
      ${activos.length ? html`<ul class="planes">${activos.map((p) => {
    const pendientes = servicio.pendientesDe(p);
    const nombre = nombreCompleto(servicio.donante(p.donanteId));
    return html`<li class="plan">
          <p><strong>${nombre}</strong><br>${euros(p.importe)}, ${PERIODICIDADES[p.periodicidad].nombre.toLowerCase()}, por ${formaPagoEnFrase(p.formaPago)}</p>
          <p>${pendientes.length ? html`Pendiente: ${pendientes.slice(-3).map(fechaCorta).join(', ')}${pendientes.length > 3 && ` y ${pendientes.length - 3} más`}` : 'Al día'}</p>
          <div class="acciones">
            ${pendientes.length > 0 && html`<button type="button" class="boton boton--pequeno boton--principal" data-cobrar="${p.id}">Registrar ${pendientes.length === 1 ? 'el cobro' : `los ${pendientes.length} cobros`}<span class="oculto"> de ${nombre}</span></button>`}
            <button type="button" class="boton boton--pequeno" data-terminar="${p.id}">Terminar<span class="oculto"> la donación periódica de ${nombre}</span></button>
          </div></li>`;
  })}</ul>` : vacio('No hay donaciones periódicas activas.')}`,
    montar(raiz) {
      const alPulsar = (dato, accion) => raiz.querySelectorAll(`[data-${dato}]`).forEach((boton) => {
        boton.addEventListener('click', async () => {
          try { await accion(boton.dataset[dato]); } catch (error) {
            if (!error.errores) throw error;
            avisar(error.message);
          }
        });
      });
      const selector = raiz.querySelector('#ejercicio');
      selector?.addEventListener('change', () => {
        filtro = Number(selector.value);
        refrescar();
        document.querySelector('#ejercicio').focus();
      });
      alPulsar('emitir', (id) => ir(`/certificados/${servicio.emitirIndividual(id).id}`));
      alPulsar('confirmar', async (id) => {
        if (!await confirmar({
          titulo: 'Confirmar la donación',
          texto: '¿La persona donante ha confirmado que la donación es irrevocable y que no recibe nada a cambio?',
          accion: 'Sí, confirmar',
        })) return;
        servicio.confirmarIrrevocable(id);
        refrescar();
        avisar('Donación confirmada. Ya puedes certificarla.');
      });
      alPulsar('eliminar', async (id) => {
        if (!await confirmar({ titulo: 'Eliminar la donación', texto: 'Se quitará del registro. No se puede deshacer.', accion: 'Eliminar' })) return;
        servicio.eliminarDonacion(id);
        refrescar();
        avisar('Donación eliminada.');
      });
      alPulsar('cobrar', (id) => {
        const n = servicio.registrarCobros(id);
        refrescar();
        avisar(n === 1 ? 'Cobro registrado.' : `${n} cobros registrados.`);
      });
      alPulsar('terminar', async (id) => {
        if (!await confirmar({ titulo: 'Terminar la donación periódica', texto: 'No se propondrán más cobros. Lo ya registrado se conserva.', accion: 'Terminar' })) return;
        servicio.terminarPlan(id);
        refrescar();
        avisar('Donación periódica terminada.');
      });
    },
  };
}

export function formulario({ servicio, ir, avisar }, donanteId = '') {
  const opciones = opcionesDonantes(servicio);
  if (!opciones.length) return { titulo: 'Registrar donación', contenido: sinDonantes };
  return {
    titulo: 'Registrar donación',
    contenido: html`
      <p><a href="#/donaciones">Volver</a></p>
      <h1>Registrar donación</h1>
      ${intro('Apunta el dinero cuando ya se ha recibido.', ['Elige a la persona.', 'Escribe el día y el dinero que ha dado.'])}
      <form class="formulario papel">
        ${resumenErrores}
        ${desplegable({ id: 'donanteId', etiqueta: 'Donante', valor: donanteId, opciones })}
        ${campo({ id: 'importe', etiqueta: 'Importe en euros', inputmode: 'decimal', ayuda: 'Por ejemplo: 50 o 1.250,75', clase: 'campo--corto' })}
        ${campo({ id: 'fecha', etiqueta: 'Fecha en que se recibió', tipo: 'date', valor: servicio.hoy(), max: servicio.hoy(), clase: 'campo--corto' })}
        ${desplegable({ id: 'formaPago', etiqueta: 'Forma de pago', opciones: Object.entries(FORMAS_PAGO) })}
        ${irrevocable}
        ${notaPrivacidad}
        <div class="acciones"><button class="boton boton--principal">Registrar donación</button></div>
      </form>`,
    montar(raiz) {
      alEnviar(raiz.querySelector('form'), (datos) => {
        const nueva = servicio.registrarDonacion({ ...datos, importe: aCentimos(datos.importe) });
        filtro = ejercicioDe(nueva.fecha);
        ir('/donaciones');
        avisar(`Donación de ${euros(nueva.importe)} registrada.`);
      });
    },
  };
}

export function formularioPlan({ servicio, ir, avisar }) {
  const opciones = opcionesDonantes(servicio);
  if (!opciones.length) return { titulo: 'Donación periódica', contenido: sinDonantes };
  return {
    titulo: 'Donación periódica',
    contenido: html`
      <p><a href="#/donaciones">Volver</a></p>
      <h1>Donación periódica</h1>
      ${intro('Recibí te recordará cada cobro. El dinero no se apunta solo: lo confirmas tú.', ['Una donación periódica se repite.', 'Por ejemplo, cada mes.', 'Tú confirmas cuándo llega el dinero.'])}
      <form class="formulario papel">
        ${resumenErrores}
        ${desplegable({ id: 'donanteId', etiqueta: 'Donante', opciones })}
        ${campo({ id: 'importe', etiqueta: 'Importe de cada cobro en euros', inputmode: 'decimal', ayuda: 'Por ejemplo: 20', clase: 'campo--corto' })}
        ${desplegable({ id: 'periodicidad', etiqueta: 'Cada cuánto', opciones: Object.entries(PERIODICIDADES).map(([k, v]) => [k, v.nombre]) })}
        ${campo({ id: 'inicio', etiqueta: 'Fecha del primer cobro', tipo: 'date', valor: servicio.hoy(), clase: 'campo--corto' })}
        ${desplegable({ id: 'formaPago', etiqueta: 'Forma de pago', valor: 'domiciliacion', opciones: Object.entries(FORMAS_PAGO) })}
        ${irrevocable}
        ${notaPrivacidad}
        <div class="acciones"><button class="boton boton--principal">Guardar donación periódica</button></div>
      </form>`,
    montar(raiz) {
      alEnviar(raiz.querySelector('form'), (datos) => {
        servicio.crearPlan({ ...datos, importe: aCentimos(datos.importe) });
        ir('/donaciones');
        avisar('Donación periódica guardada.');
      });
    },
  };
}
