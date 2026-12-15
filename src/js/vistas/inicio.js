import { crearCertificado, impedimentos } from '../dominio/certificados.js';
import { sumar, totalesPorEjercicio } from '../dominio/donaciones.js';
import { ejercicioDe, euros } from '../dominio/formato.js';
import { hojaCertificado } from '../ui/certificado.js';
import { intro } from '../ui/componentes.js';
import { html } from '../ui/html.js';
import { cargarDemo } from './entidad.js';

const bienvenida = (ctx) => ({
  titulo: 'Inicio',
  contenido: html`
    <div class="portada">
      <div>
        <h1>Cada donación, con su certificado</h1>
        ${intro(
    'Apunta el dinero que recibe tu entidad y entrega a cada donante un certificado válido para su declaración de la renta.',
    ['Aquí apuntas el dinero que dan las personas a tu entidad.', 'Después haces un papel para cada persona.', 'Con ese papel, la persona paga menos impuestos.'],
  )}
        <div class="acciones">
          <a class="boton boton--principal" href="#/entidad">Rellenar la ficha de la entidad</a>
          <a class="boton" href="#/donar">Ver página de donación pública</a>
          <button type="button" class="boton" data-demo>Probar con datos ficticios</button>
        </div>
      </div>
      <div class="talonario" aria-hidden="true">
        <div class="copia copia--rosa"><span>Para Hacienda</span></div>
        <div class="copia copia--amarilla"><span>Para la entidad</span></div>
        <div class="copia copia--blanca"><strong>Certificado de donación</strong><span>Para quien dona</span></div>
      </div>
    </div>`,
  montar: (raiz) => raiz.querySelector('[data-demo]').addEventListener('click', () => cargarDemo(ctx)),
});

export function portada(ctx) {
  const { servicio } = ctx;
  const { entidad, donantes, donaciones, planes } = servicio.estado;
  if (!entidad && !donaciones.length && !donantes.length) return bienvenida(ctx);

  const anio = ejercicioDe(servicio.hoy());
  const delAnio = donaciones.filter((d) => ejercicioDe(d.fecha) === anio);
  const quienes = new Set(delAnio.map((d) => d.donanteId)).size;
  const { certificados } = servicio.estado;
  const certificadas = new Set(certificados.filter((c) => c.estado === 'vigente').flatMap((c) => c.donaciones.map((d) => d.id)));
  const sinCertificar = delAnio.filter((d) => !certificadas.has(d.id)).length;
  const cobros = planes.reduce((n, p) => n + servicio.pendientesDe(p).length, 0);
  const anterior = totalesPorEjercicio(donaciones)[anio - 1] ?? 0;

  // Enseña el último certificado o, si no hay, cómo quedaría el de la última donación.
  const ultimo = certificados.filter((c) => c.estado === 'vigente').at(-1);
  const ultima = [...donaciones].sort((a, b) => a.fecha.localeCompare(b.fecha)).at(-1);
  const donante = ultima && servicio.donante(ultima.donanteId);
  const muestra = !ultimo && ultima && !impedimentos({ entidad, donante, donaciones: [ultima] }).length
    ? crearCertificado({ tipo: 'individual', numero: 'sin emitir', fechaEmision: servicio.hoy(), entidad, donante, donaciones: [ultima] })
    : null;

  return {
    titulo: 'Inicio',
    contenido: html`
      <div class="portada">
        <div>
          <h1>${delAnio.length ? html`${quienes} ${quienes === 1 ? 'donante ha' : 'donantes han'} dado ${euros(sumar(delAnio))} en ${anio}` : html`Aún no hay donaciones en ${anio}`}</h1>
          ${intro(
    anterior ? `En ${anio - 1} fueron ${euros(anterior)}.` : 'Registra las donaciones según llegan y emite los certificados cuando los necesites.',
    ['Esta es la página principal.', 'Aquí ves el dinero de este año y lo que falta por hacer.'],
  )}
          <div class="acciones">
            <a class="boton boton--principal" href="#/donaciones/nueva">Registrar donación</a>
            <a class="boton" href="#/donantes/nuevo">Dar de alta donante</a>
            <a class="boton" href="#/impacto">Ver impacto</a>
            <a class="boton" href="#/donar">Página de donación pública</a>
          </div>
          <h2>Por hacer</h2>
          <ul class="pendientes">
            ${!entidad && html`<li><a href="#/entidad">Rellena la ficha de la entidad</a> para poder emitir certificados.</li>`}
            ${entidad && !entidad.acogidaLey49 && html`<li><a href="#/entidad">Confirma el régimen de la Ley 49/2002</a> para poder emitir certificados.</li>`}
            ${cobros > 0 && html`<li><a href="#/donaciones">${cobros === 1 ? '1 cobro periódico por registrar' : `${cobros} cobros periódicos por registrar`}</a></li>`}
            ${sinCertificar > 0 && html`<li><a href="#/certificados">${sinCertificar === 1 ? '1 donación sin certificar' : `${sinCertificar} donaciones sin certificar`} en ${anio}</a></li>`}
            ${entidad?.acogidaLey49 && !cobros && !sinCertificar && html`<li>Está todo al día.</li>`}
          </ul>
        </div>
        ${(ultimo || muestra) && html`
          <div class="portada__hoja">
            <h2>${ultimo ? 'Último certificado emitido' : 'Así quedará el próximo certificado'}</h2>
            <div class="pila">${hojaCertificado(ultimo ?? muestra, { muestra: !ultimo })}</div>
            ${ultimo && html`<p><a href="#/certificados/${ultimo.id}">Abrir el certificado ${ultimo.numero}</a></p>`}
          </div>`}
      </div>`,
  };
}
