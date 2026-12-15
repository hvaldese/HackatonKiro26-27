import { estadisticasEjercicio } from '../dominio/donaciones.js';
import { ejercicioDe, euros } from '../dominio/formato.js';
import { barras, intro, vacio } from '../ui/componentes.js';
import { html } from '../ui/html.js';

const MESES = ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'];

export function impacto(ctx) {
  const { servicio } = ctx;
  const { donaciones, donantes } = servicio.estado;
  const ejercicio = ejercicioDe(servicio.hoy());
  
  const estadisticas = estadisticasEjercicio(donaciones, donantes, ejercicio);
  
  // Si no hay donaciones, mostrar mensaje
  if (estadisticas.total === 0) {
    return {
      titulo: 'Impacto',
      contenido: html`
        <h1>Impacto de las donaciones en ${ejercicio}</h1>
        ${intro(
          `Aquí verás el resumen de las donaciones recibidas en ${ejercicio}.`,
          ['Esta página muestra el dinero que habéis recibido este año.', 'Todavía no hay donaciones registradas.'],
        )}
        ${vacio(`Aún no hay donaciones en ${ejercicio}`, html`<a class="boton boton--principal" href="#/donaciones/nueva">Registrar la primera donación</a>`)}
      `,
    };
  }
  
  // Calcular estadísticas del año anterior
  const estadisticasAnterior = estadisticasEjercicio(donaciones, donantes, ejercicio - 1);
  const hayAnterior = estadisticasAnterior.total > 0;
  const diferencia = hayAnterior ? estadisticas.total - estadisticasAnterior.total : null;
  const porcentaje = hayAnterior && estadisticasAnterior.total > 0 
    ? Math.round((diferencia / estadisticasAnterior.total) * 100) 
    : null;
  
  return {
    titulo: 'Impacto',
    contenido: html`
      <h1>Impacto de las donaciones en ${ejercicio}</h1>
      ${intro(
        `Resumen de las donaciones recibidas en ${ejercicio}${hayAnterior ? ` comparado con ${ejercicio - 1}` : ''}.`,
        ['Esta página muestra el dinero que habéis recibido este año.', hayAnterior ? 'También compara con el año anterior.' : 'Es el primer año con donaciones.'],
      )}
      
      <h2>Resumen del ejercicio</h2>
      <dl class="datos">
        <div>
          <dt>Total recaudado</dt>
          <dd>${euros(estadisticas.total)}</dd>
        </div>
        ${hayAnterior && html`<div>
          <dt>Diferencia con ${ejercicio - 1}</dt>
          <dd>${diferencia >= 0 ? '+' : ''}${euros(diferencia)} (${porcentaje >= 0 ? '+' : ''}${porcentaje}%)</dd>
        </div>`}
        <div>
          <dt>Número de donantes</dt>
          <dd>${estadisticas.numeroDonantes}</dd>
        </div>
        <div>
          <dt>Media por donante</dt>
          <dd>${euros(estadisticas.media)}</dd>
        </div>
        <div>
          <dt>Donantes recurrentes</dt>
          <dd>${estadisticas.recurrentes}</dd>
        </div>
      </dl>
      
      <h2>Evolución mensual</h2>
      ${barras({
        titulo: `Donaciones recibidas cada mes en ${ejercicio}`,
        datos: MESES.map((mes, i) => ({
          etiqueta: mes,
          valor: estadisticas.totalesMes[i],
          texto: euros(estadisticas.totalesMes[i]),
        })),
      })}
    `,
  };
}
