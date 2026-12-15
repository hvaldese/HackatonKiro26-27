import { totalesPorEjercicio } from '../dominio/donaciones.js';
import { ejercicioDe, euros, fechaCorta } from '../dominio/formato.js';
import { hojaCertificado } from '../ui/certificado.js';
import { intro, tabla, vacio } from '../ui/componentes.js';
import { desplegable } from '../ui/formularios.js';
import { html } from '../ui/html.js';
import { descargarPdf } from '../ui/pdf.js';
import { nombreCompleto } from '../dominio/donantes.js';

export function lista({ servicio, ir, avisar }) {
  const certificados = [...servicio.estado.certificados].reverse();
  const anio = ejercicioDe(servicio.hoy());
  const conDonaciones = servicio.estado.donantes
    .filter((d) => !d.bloqueado)
    .map((d) => ({ d, total: totalesPorEjercicio(servicio.donacionesDe(d.id))[anio] ?? 0 }))
    .filter(({ total }) => total > 0);

  return {
    titulo: 'Certificados',
    contenido: html`
      <h1>Certificados</h1>
      ${intro(
    'Emite un certificado por donación desde la lista de donaciones, o uno anual por donante desde aquí.',
    ['Un certificado es un papel que dice cuánto dinero ha dado una persona.', 'Sirve para la declaración de la renta.'],
  )}
      ${conDonaciones.length > 0 && html`
        <form class="papel linea">
          <h2>Certificado anual de ${anio}</h2>
          ${desplegable({ id: 'donante', etiqueta: 'Donante', vacio: null, opciones: conDonaciones.map(({ d, total }) => [d.id, `${nombreCompleto(d)} (${euros(total)})`]) })}
          <button class="boton boton--principal">Emitir certificado anual</button>
          <p class="campo__ayuda">Para otros años, abre la ficha del donante.</p>
        </form>`}
      ${certificados.length ? tabla({
    titulo: 'Certificados emitidos',
    columnas: [{ texto: 'Número' }, { texto: 'Donante' }, { texto: 'Tipo' }, { texto: 'Emitido' }, { texto: 'Importe', numero: true }, { texto: 'Estado' }],
    filas: certificados.map((c) => [
      html`<a href="#/certificados/${c.id}">${c.numero}</a>`, c.donante.nombre,
      c.tipo === 'anual' ? `Anual ${c.ejercicio}` : 'Individual', fechaCorta(c.fechaEmision), euros(c.total),
      c.estado === 'vigente' ? 'Vigente' : 'Anulado',
    ]),
  }) : vacio('Todavía no has emitido certificados.', html`<a class="boton" href="#/donaciones">Ir a las donaciones</a>`)}`,
    montar(raiz) {
      const form = raiz.querySelector('form');
      form?.addEventListener('submit', (e) => {
        e.preventDefault();
        try {
          ir(`/certificados/${servicio.emitirAnual(form.elements.donante.value, anio).id}`);
        } catch (error) { avisar(error.message); }
      });
    },
  };
}

export function ficha({ servicio, avisar, confirmar, refrescar }, id) {
  const c = servicio.certificado(id);
  if (!c) {
    return { titulo: 'Certificado no encontrado', contenido: html`<h1>Certificado no encontrado</h1><p><a href="#/certificados">Ver todos los certificados</a></p>` };
  }
  return {
    titulo: `Certificado ${c.numero}`,
    contenido: html`
      <div class="no-imprimir">
        <p><a href="#/certificados">Todos los certificados</a></p>
        <h1>Certificado ${c.numero}</h1>
        ${intro('Imprímelo o descárgalo, fírmalo y entrégalo a la persona donante.', ['Este es el certificado.', 'Imprímelo y fírmalo.', 'Después dáselo a la persona.'])}
        <div class="acciones">
          <button type="button" class="boton boton--principal" data-imprimir>Imprimir</button>
          <button type="button" class="boton" data-pdf>Descargar PDF</button>
          ${c.estado === 'vigente' && html`<button type="button" class="boton boton--peligro" data-anular>Anular</button>`}
        </div>
      </div>
      <div class="pila pila--grande">${hojaCertificado(c)}</div>`,
    montar(raiz) {
      raiz.querySelector('[data-imprimir]').addEventListener('click', () => window.print());
      raiz.querySelector('[data-pdf]').addEventListener('click', async () => {
        try { await descargarPdf(c); avisar('PDF descargado.'); } catch (error) { avisar(error.message); }
      });
      raiz.querySelector('[data-anular]')?.addEventListener('click', async () => {
        if (!await confirmar({
          titulo: 'Anular el certificado',
          texto: `El certificado ${c.numero} dejará de ser válido y su número no se volverá a usar. Avisa a la persona donante si ya se lo entregaste.`,
          accion: 'Anular',
        })) return;
        servicio.anularCertificado(id);
        refrescar();
        avisar('Certificado anulado.');
      });
    },
  };
}
