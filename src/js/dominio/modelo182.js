// Borrador del fichero del modelo 182 (registros de 250 posiciones).
// Posiciones según el diseño de registro publicado por la Agencia Tributaria.
import { apellidosYNombre } from './donantes.js';
import { totalesPorEjercicio } from './donaciones.js';
import { esRecurrente, porcentajeModelo182 } from './deduccion.js';

/** Mayúsculas, sin tildes ni signos raros. Conserva Ñ y Ç. */
export function normalizarTexto(texto) {
  return String(texto ?? '')
    .toUpperCase()
    .replace(/Ñ/g, '\u0001').replace(/Ç/g, '\u0002')
    .normalize('NFD').replace(/[̀-ͯ]/g, '')
    .replace(/\u0001/g, 'Ñ').replace(/\u0002/g, 'Ç')
    .replace(/[^A-Z0-9ÑÇ &-]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

const alfa = (texto, largo) => normalizarTexto(texto).slice(0, largo).padEnd(largo, ' ');
const num = (valor, largo) => {
  const texto = String(valor ?? 0);
  if (texto.length > largo) throw new RangeError(`El valor ${texto} no cabe en ${largo} posiciones.`);
  return texto.padStart(largo, '0');
};
const nif = (valor) => String(valor).padStart(9, '0');
const blancos = (largo) => ' '.repeat(largo);

/** Una fila por donante, con lo que hay que declarar del ejercicio. */
export function filasDeclarables(ejercicio, donantes, donaciones) {
  return donantes
    .map((donante) => {
      const totales = totalesPorEjercicio(donaciones.filter((d) => d.donanteId === donante.id));
      const total = totales[ejercicio] ?? 0;
      const recurrente = esRecurrente(totales, ejercicio);
      return {
        donante, total, recurrente,
        porcentaje: porcentajeModelo182(donante.tipo, total, recurrente),
      };
    })
    .filter((fila) => fila.total > 0)
    .sort((a, b) => apellidosYNombre(a.donante).localeCompare(apellidosYNombre(b.donante), 'es'));
}

function registroDeclarante(ejercicio, entidad, filas) {
  const total = filas.reduce((suma, f) => suma + f.total, 0);
  return [
    '1', '182', num(ejercicio, 4), nif(entidad.nif), // 1-17
    alfa(entidad.denominacion, 40), // 18-57
    'T', // 58 presentación telemática
    num(entidad.telefono || 0, 9), // 59-67
    alfa(entidad.representante, 40), // 68-107
    num(0, 13), // 108-120 justificante: lo asigna la presentación
    blancos(2), // 121-122 ni complementaria ni sustitutiva
    num(0, 13), // 123-135
    num(filas.length, 9), // 136-144
    num(total, 15), // 145-159 importe total (13 enteros + 2 decimales)
    '1', // 160 entidad del título III de la Ley 49/2002
    blancos(90), // 161-250
  ].join('');
}

function registroDeclarado(ejercicio, entidad, fila) {
  const { donante, total, porcentaje, recurrente } = fila;
  return [
    '2', '182', num(ejercicio, 4), nif(entidad.nif), // 1-17
    nif(donante.nif), // 18-26
    blancos(9), // 27-35 representante legal
    alfa(apellidosYNombre(donante), 40), // 36-75
    donante.codigoPostal.slice(0, 2), // 76-77 provincia
    'A', // 78 donativo no incluido en actividades prioritarias
    num(porcentaje * 100, 5), // 79-83
    num(total, 13), // 84-96 importe (11 enteros + 2 decimales)
    ' ', // 97 en especie: no
    num(0, 7), // 98-104 deducción autonómica: no
    donante.tipo === 'juridica' ? 'J' : 'F', // 105
    ' ', // 106 revocación
    num(0, 4), // 107-110
    blancos(21), // 111-131
    recurrente ? '1' : '2', // 132
    blancos(118), // 133-250
  ].join('');
}

export function generarFichero182(ejercicio, entidad, filas) {
  const lineas = [
    registroDeclarante(ejercicio, entidad, filas),
    ...filas.map((fila) => registroDeclarado(ejercicio, entidad, fila)),
  ];
  if (lineas.some((linea) => linea.length !== 250)) {
    throw new Error('Algún registro no tiene 250 posiciones.');
  }
  return `${lineas.join('\r\n')}\r\n`;
}

/** Evita que una hoja de cálculo interprete un texto como fórmula. */
const celda = (valor) => {
  const texto = String(valor);
  const seguro = /^[=+\-@\t]/.test(texto) ? `'${texto}` : texto;
  return `"${seguro.replace(/"/g, '""')}"`;
};

export function generarCsv182(ejercicio, filas) {
  const cabecera = ['Ejercicio', 'NIF', 'Apellidos y nombre o razón social', 'Provincia', 'Clave',
    'Importe', '% deducción', 'Naturaleza', 'Recurrencia'];
  const cuerpo = filas.map((f) => [
    ejercicio, f.donante.nif, apellidosYNombre(f.donante), f.donante.codigoPostal.slice(0, 2), 'A',
    (f.total / 100).toFixed(2).replace('.', ','), f.porcentaje,
    f.donante.tipo === 'juridica' ? 'J' : 'F', f.recurrente ? 1 : 2,
  ]);
  return `﻿${[cabecera, ...cuerpo].map((fila) => fila.map(celda).join(';')).join('\r\n')}\r\n`;
}

/** El fichero oficial va en ISO-8859-1, no en UTF-8. */
export const aLatin1 = (texto) => Uint8Array.from(texto, (c) => c.charCodeAt(0) & 0xff);
