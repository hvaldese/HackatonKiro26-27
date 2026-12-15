// Piezas que comparten varias vistas.
import { html } from './html.js';

/** Introducción de cada pantalla en dos versiones: normal y lectura fácil. */
export const intro = (normal, facil) => html`
  <p class="intro solo-normal">${normal}</p>
  <div class="intro solo-facil">${facil.map((frase) => html`<p>${frase}</p>`)}</div>`;

/**
 * Tabla que en pantallas estrechas se convierte en fichas. Los role explícitos
 * hacen falta porque al cambiar display el navegador pierde la semántica.
 */
export const tabla = ({ titulo, columnas, filas }) => html`
  <table class="tabla" role="table">
    <caption>${titulo}</caption>
    <thead role="rowgroup"><tr role="row">
      ${columnas.map((c) => html`<th role="columnheader" scope="col" class="${c.numero ? 'numero' : ''}">${c.texto}</th>`)}
    </tr></thead>
    <tbody role="rowgroup">
      ${filas.map((fila) => html`<tr role="row">
        ${fila.map((celda, i) => html`<td role="cell" data-titulo="${columnas[i].texto}" class="${columnas[i].numero ? 'numero' : ''} ${columnas[i].acciones ? 'celda-acciones' : ''}">${celda}</td>`)}
      </tr>`)}
    </tbody>
  </table>`;

export const vacio = (texto, accion) => html`<div class="vacio"><p>${texto}</p>${accion}</div>`;

export function descargar(nombre, contenido, tipo) {
  const url = URL.createObjectURL(new Blob([contenido], { type: tipo }));
  const enlace = document.createElement('a');
  enlace.href = url;
  enlace.download = nombre;
  enlace.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function avisar(texto) {
  const zona = document.querySelector('#avisos');
  const aviso = document.createElement('p');
  aviso.className = 'aviso';
  aviso.textContent = texto;
  zona.replaceChildren(aviso);
  clearTimeout(avisar.reloj);
  avisar.reloj = setTimeout(() => aviso.remove(), 8000);
}

/** Pide confirmación. Devuelve una promesa con true o false. */
export function confirmar({ titulo, texto, accion }) {
  const dialogo = document.querySelector('#dialogo');
  dialogo.querySelector('#dialogo-titulo').textContent = titulo;
  dialogo.querySelector('#dialogo-texto').textContent = texto;
  const si = dialogo.querySelector('#dialogo-si');
  const no = dialogo.querySelector('#dialogo-no');
  si.textContent = accion;
  return new Promise((resolver) => {
    dialogo.returnValue = '';
    si.onclick = () => dialogo.close('si');
    no.onclick = () => dialogo.close('');
    dialogo.onclose = () => resolver(dialogo.returnValue === 'si');
    dialogo.showModal();
    no.focus();
  });
}

/** Gráfico de barras sencillo. La cifra siempre está escrita, no depende de la barra. */
export const barras = ({ titulo, datos }) => {
  const maximo = Math.max(...datos.map((d) => d.valor), 1);
  return html`
    <figure class="barras">
      <figcaption>${titulo}</figcaption>
      <dl>
        ${datos.map((d) => html`<div>
          <dt>${d.etiqueta}</dt>
          <dd><span class="barras__cifra">${d.texto}</span>
            <svg viewBox="0 0 100 6" preserveAspectRatio="none" aria-hidden="true" focusable="false"><rect width="${((d.valor / maximo) * 100).toFixed(1)}" height="6"/></svg>
          </dd></div>`)}
      </dl>
    </figure>`;
};
