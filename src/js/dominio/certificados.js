// Contenido y validez del certificado (art. 24 de la Ley 49/2002 y art. 6 del RD 1270/2003).
import { domicilioCompleto, nombreCompleto, validarDonante, validarEntidad } from './donantes.js';
import { sumar } from './donaciones.js';
import { ejercicioDe } from './formato.js';

/** Motivos por los que todavía no se puede emitir. Lista vacía: se puede. */
export function impedimentos({ entidad, donante, donaciones }) {
  const motivos = [];
  if (!entidad || Object.keys(validarEntidad(entidad)).length) {
    motivos.push('Completa la ficha de la entidad.');
  }
  if (!entidad?.acogidaLey49) {
    motivos.push('La entidad no consta como acogida al régimen fiscal de la Ley 49/2002, así que sus certificados no dan derecho a deducción.');
  }
  if (!donante || Object.keys(validarDonante(donante)).length) {
    motivos.push('Completa los datos de la persona donante.');
  }
  if (!donaciones.length) motivos.push('No hay donaciones que certificar.');
  if (donaciones.some((d) => !d.irrevocable)) {
    motivos.push('Falta confirmar que la donación es irrevocable y sin contraprestación.');
  }
  return motivos;
}

export function siguienteNumero(certificados, anio) {
  const prefijo = `${anio}/`;
  const usados = certificados
    .filter((c) => c.numero.startsWith(prefijo))
    .map((c) => Number(c.numero.slice(prefijo.length)));
  return prefijo + String(Math.max(0, ...usados) + 1).padStart(4, '0');
}

/**
 * Crea el certificado con una copia de los datos: si después cambia la ficha,
 * lo ya emitido no se altera.
 */
export function crearCertificado({ tipo, numero, fechaEmision, entidad, donante, donaciones }) {
  const ordenadas = [...donaciones].sort((a, b) => a.fecha.localeCompare(b.fecha));
  return {
    numero,
    tipo,
    estado: 'vigente',
    fechaEmision,
    ejercicio: ejercicioDe(ordenadas[0].fecha),
    donanteId: donante.id,
    entidad: {
      denominacion: entidad.denominacion,
      nif: entidad.nif,
      domicilio: domicilioCompleto(entidad),
      municipio: entidad.municipio,
      finalidad: entidad.finalidad,
      representante: entidad.representante,
      cargo: entidad.cargo,
    },
    donante: {
      tipo: donante.tipo,
      nombre: nombreCompleto(donante),
      nif: donante.nif,
      domicilio: domicilioCompleto(donante),
    },
    donaciones: ordenadas.map(({ id, fecha, importe, formaPago }) => ({ id, fecha, importe, formaPago })),
    total: sumar(ordenadas),
  };
}

/** 'Apoyo escolar.' -> 'apoyo escolar', para encajarlo en una frase. Respeta las siglas. */
const enFrase = (texto) => {
  const limpio = texto.trim().replace(/\.$/, '');
  return /^[A-ZÁÉÍÓÚÑ][a-záéíóúñ]/.test(limpio) ? limpio[0].toLowerCase() + limpio.slice(1) : limpio;
};

/** Menciones legales. Las usan la versión imprimible y el PDF para no divergir. */
export function menciones(certificado) {
  const { entidad, tipo } = certificado;
  const lista = [
    `${entidad.denominacion} está incluida entre las entidades beneficiarias del mecenazgo reguladas en el artículo 16 de la Ley 49/2002, de 23 de diciembre.`,
    `${tipo === 'anual' ? 'Las donaciones tienen' : 'La donación tiene'} carácter irrevocable, sin perjuicio de lo establecido en las normas imperativas civiles que regulan la revocación de donaciones.`,
    `La entidad destinará el importe recibido al cumplimiento de su finalidad específica: ${enFrase(entidad.finalidad)}.`,
  ];
  if (tipo === 'anual') {
    lista.push('Este certificado agrupa las donaciones del ejercicio y no se suma a los certificados individuales de esas mismas donaciones.');
  }
  return lista;
}
