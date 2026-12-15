// Reglas de las donaciones en dinero, puntuales y periódicas.
import { ejercicioDe, esFechaISO, sumarMeses } from './formato.js';
import { esRecurrente } from './deduccion.js';

export const FORMAS_PAGO = {
  transferencia: 'Transferencia',
  domiciliacion: 'Domiciliación bancaria',
  tarjeta: 'Tarjeta',
  bizum: 'Bizum',
  efectivo: 'Efectivo',
};

/** Forma de pago dentro de una frase: 'transferencia', pero 'Bizum'. */
export const formaPagoEnFrase = (clave) =>
  (clave === 'bizum' ? 'Bizum' : FORMAS_PAGO[clave].toLowerCase());

export const PERIODICIDADES = {
  mensual: { nombre: 'Cada mes', meses: 1 },
  trimestral: { nombre: 'Cada tres meses', meses: 3 },
  anual: { nombre: 'Cada año', meses: 12 },
};

const IMPORTE_MAXIMO = 100_000_000; // un millón de euros: por encima, casi seguro es un error

function validarComun(d, errores) {
  if (!d.donanteId) errores.donanteId = 'Elige quién hace la donación.';
  if (!Number.isInteger(d.importe) || d.importe <= 0) {
    errores.importe = 'Escribe un importe mayor que cero, por ejemplo 50,00.';
  } else if (d.importe > IMPORTE_MAXIMO) {
    errores.importe = 'El importe supera un millón de euros. Comprueba que es correcto.';
  }
  if (!FORMAS_PAGO[d.formaPago]) errores.formaPago = 'Elige la forma de pago.';
}

export function validarDonacion(d, hoy) {
  const errores = {};
  validarComun(d, errores);
  if (!esFechaISO(d.fecha)) errores.fecha = 'Escribe la fecha en que se recibió el dinero.';
  else if (d.fecha > hoy) errores.fecha = 'La fecha no puede ser posterior a hoy.';
  else if (d.fecha < '2000-01-01') errores.fecha = 'Comprueba el año de la fecha.';
  return errores;
}

export function validarPlan(p) {
  const errores = {};
  validarComun(p, errores);
  if (!PERIODICIDADES[p.periodicidad]) errores.periodicidad = 'Elige cada cuánto se repite.';
  if (!esFechaISO(p.inicio) || p.inicio < '2000-01-01') errores.inicio = 'Escribe la fecha del primer cobro.';
  return errores;
}

/** Fechas de cobro de un plan que ya han vencido y todavía no se han registrado. */
export function cobrosPendientes(plan, donaciones, hoy) {
  if (!plan.activo) return [];
  const registradas = new Set(
    donaciones.filter((d) => d.planId === plan.id).map((d) => d.fecha),
  );
  const descartadas = new Set(plan.descartadas ?? []);
  const { meses } = PERIODICIDADES[plan.periodicidad];
  const pendientes = [];
  for (let i = 0; ; i += 1) {
    const fecha = sumarMeses(plan.inicio, i * meses);
    if (fecha > hoy) break;
    if (!registradas.has(fecha) && !descartadas.has(fecha)) pendientes.push(fecha);
  }
  return pendientes;
}

export const sumar = (donaciones) => donaciones.reduce((total, d) => total + d.importe, 0);

/** { 2025: 30000, 2026: 45000 } con las donaciones que dan derecho a deducción. */
export function totalesPorEjercicio(donaciones) {
  const totales = {};
  donaciones.filter((d) => d.irrevocable).forEach((d) => {
    const ejercicio = ejercicioDe(d.fecha);
    totales[ejercicio] = (totales[ejercicio] ?? 0) + d.importe;
  });
  return totales;
}

/**
 * Estadísticas de un ejercicio: total, donantes únicos, media, recurrentes y totales mensuales.
 * @param {Array} donaciones - Lista de donaciones
 * @param {Array} donantes - Lista de donantes
 * @param {number} ejercicio - Año del ejercicio
 * @returns {Object} Estadísticas del ejercicio
 */
export function estadisticasEjercicio(donaciones, donantes, ejercicio) {
  const delEjercicio = donaciones.filter((d) => ejercicioDe(d.fecha) === ejercicio && d.irrevocable);
  
  const total = sumar(delEjercicio);
  const donanteIds = new Set(delEjercicio.map((d) => d.donanteId));
  const numeroDonantes = donanteIds.size;
  const media = numeroDonantes > 0 ? Math.round(total / numeroDonantes) : 0;
  
  // Calcular recurrentes: contar cuántos donantes son recurrentes
  const totales = totalesPorEjercicio(donaciones);
  let recurrentes = 0;
  for (const donanteId of donanteIds) {
    const donante = donantes.find((d) => d.id === donanteId);
    if (donante) {
      // Calcular totales del donante por ejercicio
      const totalesDonante = {};
      donaciones
        .filter((d) => d.donanteId === donanteId && d.irrevocable)
        .forEach((d) => {
          const ej = ejercicioDe(d.fecha);
          totalesDonante[ej] = (totalesDonante[ej] ?? 0) + d.importe;
        });
      
      if (esRecurrente(totalesDonante, ejercicio)) {
        recurrentes += 1;
      }
    }
  }
  
  // Calcular totales por mes (12 posiciones)
  const totalesMes = Array(12).fill(0);
  delEjercicio.forEach((d) => {
    const mes = parseInt(d.fecha.substring(5, 7), 10) - 1; // 0-11
    totalesMes[mes] += d.importe;
  });
  
  return {
    total,
    numeroDonantes,
    media,
    recurrentes,
    totalesMes,
  };
}
