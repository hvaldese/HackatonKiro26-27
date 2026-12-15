// El certificado en pantalla e impresión. El PDF (ui/pdf.js) usa las mismas menciones.
import { menciones } from '../dominio/certificados.js';
import { FORMAS_PAGO, formaPagoEnFrase } from '../dominio/donaciones.js';
import { euros, fechaCorta, fechaLarga } from '../dominio/formato.js';
import { html } from './html.js';

export const hojaCertificado = (c, { muestra = false } = {}) => html`
  <article class="hoja ${c.estado === 'anulado' ? 'hoja--anulada' : ''}" aria-label="Certificado de donación${muestra ? ' de muestra' : ` número ${c.numero}`}">
    <div class="hoja__matriz" aria-hidden="true">
      <span>N.º ${c.numero}</span>
      <strong>${euros(c.total)}</strong>
      <span>${c.tipo === 'anual' ? `Año ${c.ejercicio}` : fechaCorta(c.donaciones[0].fecha)}</span>
      <span>${c.donante.nombre}</span>
    </div>
    <div class="hoja__cuerpo">
      ${c.estado === 'anulado' && html`<p class="hoja__anulado"><strong>Certificado anulado.</strong> ${c.motivo}. No tiene validez.</p>`}
      <h2 class="hoja__titulo">${c.tipo === 'anual' ? `Certificado anual de donaciones ${c.ejercicio}` : 'Certificado de donación'}</h2>
      <p class="hoja__numero">Número ${c.numero}</p>
      <p>${c.entidad.representante}, ${c.entidad.cargo.toLowerCase()} de <strong>${c.entidad.denominacion}</strong>, con NIF ${c.entidad.nif} y domicilio en ${c.entidad.domicilio},</p>
      <p class="hoja__certifica">certifica que ha recibido de</p>
      <p><strong>${c.donante.nombre}</strong>, con NIF ${c.donante.nif} y domicilio fiscal en ${c.donante.domicilio},</p>
      ${c.tipo === 'individual'
    ? html`<p>un donativo en dinero de <strong class="hoja__importe">${euros(c.total)}</strong>, entregado el ${fechaLarga(c.donaciones[0].fecha)} mediante ${formaPagoEnFrase(c.donaciones[0].formaPago)}.</p>`
    : html`<p>donativos en dinero por un total de <strong class="hoja__importe">${euros(c.total)}</strong> durante el ejercicio ${c.ejercicio}:</p>
        <table class="hoja__tabla">
          <caption class="oculto">Donaciones incluidas en el certificado</caption>
          <thead><tr><th scope="col">Fecha</th><th scope="col">Forma de pago</th><th scope="col" class="numero">Importe</th></tr></thead>
          <tbody>${c.donaciones.map((d) => html`<tr><td>${fechaCorta(d.fecha)}</td><td>${FORMAS_PAGO[d.formaPago]}</td><td class="numero">${euros(d.importe)}</td></tr>`)}</tbody>
        </table>`}
      ${menciones(c).map((m) => html`<p>${m}</p>`)}
      <p>Y para que conste a efectos de la deducción por donativos, se expide en ${c.entidad.municipio}, el ${fechaLarga(c.fechaEmision)}.</p>
      <div class="hoja__firma"><p>Firma y sello</p><p>${c.entidad.representante}<br>${c.entidad.cargo}</p></div>
    </div>
  </article>`;
