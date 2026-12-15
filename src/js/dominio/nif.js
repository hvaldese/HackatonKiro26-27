// Validación de NIF, NIE y NIF de entidades. Funciones puras, sin interfaz.

const LETRAS_DNI = 'TRWAGMYFPDXBNJZSQVHLCKE';
const LETRAS_ENTIDAD = 'JABCDEFGHI';

export const normalizarNif = (valor) => String(valor ?? '').toUpperCase().replace(/[\s.-]/g, '');

export const letraDni = (numero) => LETRAS_DNI[Number(numero) % 23];

/** Dígito de control de una entidad (0-9) a partir de sus siete cifras. */
export function controlEntidad(cifras) {
  let suma = 0;
  [...cifras].forEach((cifra, i) => {
    const n = Number(cifra);
    if (i % 2 === 0) {
      const doble = n * 2;
      suma += Math.floor(doble / 10) + (doble % 10);
    } else {
      suma += n;
    }
  });
  return (10 - (suma % 10)) % 10;
}

/** Devuelve 'fisica', 'juridica' o null si el NIF no es válido. */
export function tipoDeNif(valor) {
  const nif = normalizarNif(valor);

  if (/^\d{8}[A-Z]$/.test(nif)) {
    return letraDni(nif.slice(0, 8)) === nif[8] ? 'fisica' : null;
  }
  if (/^[XYZ]\d{7}[A-Z]$/.test(nif)) {
    const numero = 'XYZ'.indexOf(nif[0]) + nif.slice(1, 8);
    return letraDni(numero) === nif[8] ? 'fisica' : null;
  }
  if (/^[KLM]\d{7}[A-J]$/.test(nif)) {
    return LETRAS_ENTIDAD[controlEntidad(nif.slice(1, 8))] === nif[8] ? 'fisica' : null;
  }
  if (/^[ABCDEFGHJNPQRSUVW]\d{7}[0-9A-J]$/.test(nif)) {
    const control = controlEntidad(nif.slice(1, 8));
    const final = nif[8];
    const conLetra = final === LETRAS_ENTIDAD[control];
    const conCifra = final === String(control);
    if ('PQRSNW'.includes(nif[0])) return conLetra ? 'juridica' : null;
    if ('ABEH'.includes(nif[0])) return conCifra ? 'juridica' : null;
    return conLetra || conCifra ? 'juridica' : null;
  }
  return null;
}

/**
 * Oculta parte del NIF de una persona física en los listados.
 * Solo quedan visibles cuatro cifras: 99999990S -> ***9999**
 */
export function ocultarNif(valor) {
  const nif = normalizarNif(valor);
  if (tipoDeNif(nif) === 'juridica') return nif;
  return `***${nif.slice(3, 7)}**`;
}

/**
 * NIF para demostraciones: formato correcto, pero en rangos que no se usan
 * para personas (99.999.9xx) ni entidades (código de provincia 00).
 */
export function nifDePrueba(tipo, indice) {
  if (tipo === 'juridica') {
    const cifras = String(indice).padStart(7, '0');
    return `B${cifras}${controlEntidad(cifras)}`;
  }
  const numero = 99999900 + (indice % 100);
  return `${numero}${letraDni(numero)}`;
}
