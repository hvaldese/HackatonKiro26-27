// Importes en céntimos (enteros) y fechas en texto ISO (aaaa-mm-dd).

/** '1.234,56' o '1234.56' -> 123456. Devuelve null si no es un importe. */
export function aCentimos(texto) {
  let t = String(texto ?? '').replace(/[€\s]/g, '');
  if (t.includes(',')) {
    if (!/^(\d+|\d{1,3}(\.\d{3})+),\d{1,2}$/.test(t)) return null;
    t = t.replace(/\./g, '').replace(',', '.');
  } else if (/^\d{1,3}(\.\d{3})+$/.test(t)) {
    t = t.replace(/\./g, '');
  }
  if (!/^\d+(\.\d{1,2})?$/.test(t)) return null;
  return Math.round(Number(t) * 100);
}

const formatoEuros = new Intl.NumberFormat('es-ES', {
  style: 'currency', currency: 'EUR', useGrouping: 'always',
});
export const euros = (centimos) => formatoEuros.format(centimos / 100);
export const importeParaCampo = (centimos) =>
  centimos == null ? '' : (centimos / 100).toFixed(2).replace('.', ',');

/** plural(1, 'donación', 'donaciones') -> '1 donación' */
export const plural = (n, uno, varios) => `${n} ${n === 1 ? uno : varios}`;

/** Fecha local de hoy en ISO. */
export function hoyISO(fecha = new Date()) {
  const dos = (n) => String(n).padStart(2, '0');
  return `${fecha.getFullYear()}-${dos(fecha.getMonth() + 1)}-${dos(fecha.getDate())}`;
}

export function esFechaISO(texto) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(texto ?? '')) return false;
  const [a, m, d] = texto.split('-').map(Number);
  const fecha = new Date(Date.UTC(a, m - 1, d));
  return fecha.getUTCFullYear() === a && fecha.getUTCMonth() === m - 1 && fecha.getUTCDate() === d;
}

export const ejercicioDe = (iso) => Number(iso.slice(0, 4));
export const fechaCorta = (iso) => iso.split('-').reverse().join('/');

const MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio',
  'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
export function fechaLarga(iso) {
  const [a, m, d] = iso.split('-').map(Number);
  return `${d} de ${MESES[m - 1]} de ${a}`;
}

/** Suma meses sin salirse del mes de destino: 31 de enero + 1 -> 28 de febrero. */
export function sumarMeses(iso, meses) {
  const [a, m, d] = iso.split('-').map(Number);
  const total = a * 12 + (m - 1) + meses;
  const anio = Math.floor(total / 12);
  const mes = total % 12;
  const ultimoDia = new Date(Date.UTC(anio, mes + 1, 0)).getUTCDate();
  const dos = (n) => String(n).padStart(2, '0');
  return `${anio}-${dos(mes + 1)}-${dos(Math.min(d, ultimoDia))}`;
}
