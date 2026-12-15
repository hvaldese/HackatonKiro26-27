// Campos de formulario accesibles y tratamiento de errores.
import { VERSION_PRIVACIDAD } from '../datos/servicio.js';
import { html } from './html.js';

const describe = (id, ayuda) => (ayuda ? `${id}-ayuda ${id}-error` : `${id}-error`);

export function campo({ id, etiqueta, valor = '', tipo = 'text', ayuda, opcional, inputmode, autocomplete = 'off', max, clase = '' }) {
  return html`
    <div class="campo ${clase}">
      <label for="${id}">${etiqueta}${opcional && html` <span class="opcional">(opcional)</span>`}</label>
      ${ayuda && html`<p class="campo__ayuda" id="${id}-ayuda">${ayuda}</p>`}
      <input id="${id}" name="${id}" type="${tipo}" value="${valor ?? ''}" autocomplete="${autocomplete}"
        ${inputmode && html`inputmode="${inputmode}"`} ${max && html`max="${max}"`} ${!opcional && html`aria-required="true"`}
        aria-describedby="${describe(id, ayuda)}">
      <p class="campo__error" id="${id}-error" hidden></p>
    </div>`;
}

export function desplegable({ id, etiqueta, valor = '', opciones, ayuda, vacio = 'Elige una opción' }) {
  return html`
    <div class="campo">
      <label for="${id}">${etiqueta}</label>
      ${ayuda && html`<p class="campo__ayuda" id="${id}-ayuda">${ayuda}</p>`}
      <select id="${id}" name="${id}" aria-required="true" aria-describedby="${describe(id, ayuda)}">
        ${vacio && html`<option value="">${vacio}</option>`}
        ${opciones.map(([v, texto]) => html`<option value="${v}" ${String(v) === String(valor) && html`selected`}>${texto}</option>`)}
      </select>
      <p class="campo__error" id="${id}-error" hidden></p>
    </div>`;
}

export function casilla({ id, texto, marcada = false, ayuda }) {
  return html`
    <div class="campo campo--casilla">
      <input type="checkbox" id="${id}" name="${id}" ${marcada && html`checked`} aria-describedby="${describe(id, ayuda)}">
      <label for="${id}">${texto}</label>
      ${ayuda && html`<p class="campo__ayuda" id="${id}-ayuda">${ayuda}</p>`}
      <p class="campo__error" id="${id}-error" hidden></p>
    </div>`;
}

/** Primera capa informativa del RGPD, junto a la casilla sin marcar. */
export const bloquePrivacidad = (responsable, texto) => html`
  <section class="privacidad" aria-labelledby="titulo-privacidad">
    <h2 id="titulo-privacidad">Información básica sobre protección de datos</h2>
    <dl>
      <div><dt>Responsable</dt><dd>${responsable}</dd></div>
      <div><dt>Para qué</dt><dd>Registrar las donaciones, emitir los certificados y cumplir las obligaciones fiscales.</dd></div>
      <div><dt>Base legal</dt><dd>Relación con la entidad y obligación legal (Ley 49/2002).</dd></div>
      <div><dt>A quién se comunica</dt><dd>A la Agencia Tributaria, cuando la ley lo exige.</dd></div>
      <div><dt>Derechos</dt><dd>Acceder, corregir, borrar y exportar los datos. <a href="#/privacidad">Leer la política de privacidad completa</a>.</dd></div>
    </dl>
    ${casilla({ id: 'consentimiento', texto })}
    <p class="campo__ayuda">Se guardarán la fecha y la versión aceptada (${VERSION_PRIVACIDAD}).</p>
  </section>`;

export const resumenErrores = html`<div class="resumen-errores" role="alert" tabindex="-1" hidden></div>`;

export function leer(formulario) {
  const datos = Object.fromEntries(new FormData(formulario));
  formulario.querySelectorAll('input[type=checkbox]').forEach((c) => { datos[c.name] = c.checked; });
  return datos;
}

export function mostrarErrores(formulario, errores) {
  formulario.querySelectorAll('[aria-invalid]').forEach((c) => c.removeAttribute('aria-invalid'));
  formulario.querySelectorAll('.campo__error').forEach((p) => { p.hidden = true; p.textContent = ''; });
  const resumen = formulario.querySelector('.resumen-errores');
  const claves = Object.keys(errores);
  resumen.hidden = !claves.length;
  if (!claves.length) return;

  claves.forEach((clave) => {
    const control = formulario.querySelector(`#${clave}`);
    const mensaje = formulario.querySelector(`#${clave}-error`);
    control?.setAttribute('aria-invalid', 'true');
    if (mensaje) { mensaje.textContent = errores[clave]; mensaje.hidden = false; }
  });
  resumen.innerHTML = html`
    <p>${claves.length === 1 ? 'Hay un dato que corregir:' : `Hay ${claves.length} datos que corregir:`}</p>
    <ul>${claves.map((clave) => html`<li><a href="#${clave}" data-ir="${clave}">${errores[clave]}</a></li>`)}</ul>`;
  resumen.querySelectorAll('[data-ir]').forEach((enlace) => enlace.addEventListener('click', (e) => {
    e.preventDefault(); // el # lo usa la navegación de la aplicación
    formulario.querySelector(`#${enlace.dataset.ir}`)?.focus();
  }));
  resumen.focus();
}

/** Envía el formulario a `guardar` y enseña los errores de validación si los hay. */
export function alEnviar(formulario, guardar) {
  formulario.noValidate = true;
  formulario.addEventListener('submit', (e) => {
    e.preventDefault();
    try {
      guardar(leer(formulario));
    } catch (error) {
      if (!error.errores) throw error;
      mostrarErrores(formulario, error.errores);
    }
  });
}
