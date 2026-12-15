import { calcularDeduccionIRPF, esRecurrente, minimoParaRecurrencia, NORMATIVA } from '../dominio/deduccion.js';
import { totalesPorEjercicio } from '../dominio/donaciones.js';
import { nombreCompleto } from '../dominio/donantes.js';
import { aCentimos, ejercicioDe, euros, importeParaCampo } from '../dominio/formato.js';
import { intro, tabla } from '../ui/componentes.js';
import { alEnviar, campo, desplegable, resumenErrores } from '../ui/formularios.js';
import { html } from '../ui/html.js';
import { ErrorValidacion } from '../datos/servicio.js';

const resultado = (r, recurrente, anio) => html`
  <h2 tabindex="-1">Se deduce ${euros(r.deduccion)}</h2>
  <p>Donar ${euros(r.importe)} le cuesta en realidad <strong>${euros(r.costeReal)}</strong>.</p>
  ${tabla({
    titulo: 'Cómo se calcula',
    columnas: [{ texto: 'Tramo' }, { texto: 'Base', numero: true }, { texto: 'Porcentaje', numero: true }, { texto: 'Deducción', numero: true }],
    filas: r.tramos.filter((t) => t.base > 0).map((t, i) => [i ? 'Resto' : `Hasta ${euros(NORMATIVA.tramoInicial)}`, euros(t.base), `${t.tipo} %`, euros(t.deduccion)]),
  })}
  <p>${recurrente
    ? html`<span class="etiqueta">Donante recurrente</span> Donó en los dos años anteriores sin bajar el importe, así que el resto se deduce al ${NORMATIVA.tipoRestoRecurrente} %.`
    : `No es donante recurrente en ${anio}: el resto se deduce al ${NORMATIVA.tipoResto} %.`}</p>
  ${r.excedeLimite && html`<p class="nota">La base se ha limitado a ${euros(r.limite)}, el ${NORMATIVA.limiteBaseLiquidable} % de la base liquidable.</p>`}`;

export function vista({ servicio }) {
  const anio = ejercicioDe(servicio.hoy());
  const personas = servicio.estado.donantes
    .filter((d) => d.tipo === 'fisica' && !d.bloqueado)
    .map((d) => ({ d, totales: totalesPorEjercicio(servicio.donacionesDe(d.id)) }));
  const cercanas = personas
    .map(({ d, totales }) => ({ d, totales, recurrente: esRecurrente(totales, anio), minimo: minimoParaRecurrencia(totales, anio) }))
    .filter((p) => p.recurrente || p.minimo !== null);

  return {
    titulo: 'Simulador de la deducción',
    contenido: html`
      <h1>Simulador de la deducción en el IRPF</h1>
      ${intro(
    'Calcula cuánto recupera una persona en la renta por lo que dona a tu entidad.',
    ['Cuando una persona da dinero, paga menos impuestos.', 'Aquí puedes calcular cuánto menos.'],
  )}
      <div class="dos-columnas">
        <form class="formulario papel papel--rosa">
          ${resumenErrores}
          ${personas.length > 0 && desplegable({ id: 'persona', etiqueta: 'Rellenar con los datos de un donante', vacio: 'Escribir los importes a mano', opciones: personas.map(({ d }) => [d.id, nombreCompleto(d)]) })}
          ${campo({ id: 'actual', etiqueta: `Donado en ${anio}, en euros`, inputmode: 'decimal', clase: 'campo--corto' })}
          ${campo({ id: 'anterior', etiqueta: `Donado en ${anio - 1}`, inputmode: 'decimal', opcional: true, clase: 'campo--corto' })}
          ${campo({ id: 'previo', etiqueta: `Donado en ${anio - 2}`, inputmode: 'decimal', opcional: true, clase: 'campo--corto' })}
          ${campo({ id: 'base', etiqueta: 'Base liquidable del IRPF', inputmode: 'decimal', opcional: true, ayuda: 'Para aplicar el límite del 10 %. No se guarda.', clase: 'campo--corto' })}
          <div class="acciones"><button class="boton boton--principal">Calcular la deducción</button></div>
        </form>
        <section id="resultado" aria-label="Resultado"><p class="vacio">Escribe un importe y pulsa «Calcular la deducción».</p></section>
      </div>

      <h2>Donantes recurrentes</h2>
      <p>Quien dona tres años seguidos sin bajar el importe deduce el ${NORMATIVA.tipoRestoRecurrente} % de lo que pasa de ${euros(NORMATIVA.tramoInicial)}. Avisar a quien está cerca le beneficia a él y a la entidad.</p>
      ${cercanas.length ? tabla({
    titulo: `Situación en ${anio}`,
    columnas: [{ texto: 'Donante' }, { texto: String(anio - 2), numero: true }, { texto: String(anio - 1), numero: true }, { texto: String(anio), numero: true }, { texto: 'Situación' }],
    filas: cercanas.map(({ d, totales, recurrente, minimo }) => [
      html`<a href="#/donantes/${d.id}">${nombreCompleto(d)}</a>`,
      euros(totales[anio - 2] ?? 0), euros(totales[anio - 1] ?? 0), euros(totales[anio] ?? 0),
      recurrente ? html`<span class="etiqueta">Recurrente</span>` : `Le faltan ${euros(minimo - (totales[anio] ?? 0))} para serlo`,
    ]),
  }) : html`<p class="vacio">Todavía no hay donantes con dos años seguidos de donaciones.</p>`}

      <p class="campo__ayuda">Cálculo orientativo. ${NORMATIVA.fuente}. Supone que solo dona a esta entidad: los primeros ${euros(NORMATIVA.tramoInicial)} se cuentan una vez entre todas. No incluye deducciones autonómicas ni el tope de la cuota íntegra.</p>`,
    montar(raiz) {
      const form = raiz.querySelector('form');
      form.elements.persona?.addEventListener('change', () => {
        const elegida = personas.find(({ d }) => d.id === form.elements.persona.value);
        ['actual', 'anterior', 'previo'].forEach((id, i) => {
          form.elements[id].value = elegida ? importeParaCampo(elegida.totales[anio - i] ?? 0) : '';
        });
      });
      alEnviar(form, (datos) => {
        const errores = {};
        const importe = (id, obligatorio) => {
          if (!datos[id].trim() && !obligatorio) return 0;
          const centimos = aCentimos(datos[id]);
          if (centimos === null || (obligatorio && centimos === 0)) errores[id] = 'Escribe un importe, por ejemplo 300 o 1.250,75.';
          return centimos;
        };
        const totales = { [anio]: importe('actual', true), [anio - 1]: importe('anterior'), [anio - 2]: importe('previo') };
        const base = datos.base.trim() ? importe('base', true) : null;
        if (Object.keys(errores).length) throw new ErrorValidacion(errores);
        form.querySelector('.resumen-errores').hidden = true;
        form.querySelectorAll('.campo__error').forEach((p) => { p.hidden = true; });
        form.querySelectorAll('[aria-invalid]').forEach((c) => c.removeAttribute('aria-invalid'));

        const recurrente = esRecurrente(totales, anio);
        const zona = raiz.querySelector('#resultado');
        zona.innerHTML = resultado(calcularDeduccionIRPF({ importe: totales[anio], recurrente, baseLiquidable: base, ejercicio: anio }), recurrente, anio);
        zona.querySelector('h2').focus();
      });
    },
  };
}
