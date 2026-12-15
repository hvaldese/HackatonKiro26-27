// Reglas de las personas donantes y de la ficha de la entidad.
import { normalizarNif, tipoDeNif } from './nif.js';

export const PROVINCIAS = {
  '01': 'Araba/Álava', '02': 'Albacete', '03': 'Alicante/Alacant', '04': 'Almería', '05': 'Ávila',
  '06': 'Badajoz', '07': 'Illes Balears', '08': 'Barcelona', '09': 'Burgos', 10: 'Cáceres',
  11: 'Cádiz', 12: 'Castellón/Castelló', 13: 'Ciudad Real', 14: 'Córdoba', 15: 'A Coruña',
  16: 'Cuenca', 17: 'Girona', 18: 'Granada', 19: 'Guadalajara', 20: 'Gipuzkoa', 21: 'Huelva',
  22: 'Huesca', 23: 'Jaén', 24: 'León', 25: 'Lleida', 26: 'La Rioja', 27: 'Lugo', 28: 'Madrid',
  29: 'Málaga', 30: 'Murcia', 31: 'Navarra', 32: 'Ourense', 33: 'Asturias', 34: 'Palencia',
  35: 'Las Palmas', 36: 'Pontevedra', 37: 'Salamanca', 38: 'Santa Cruz de Tenerife',
  39: 'Cantabria', 40: 'Segovia', 41: 'Sevilla', 42: 'Soria', 43: 'Tarragona', 44: 'Teruel',
  45: 'Toledo', 46: 'Valencia/València', 47: 'Valladolid', 48: 'Bizkaia', 49: 'Zamora',
  50: 'Zaragoza', 51: 'Ceuta', 52: 'Melilla',
};

/** Las dos primeras cifras del código postal son el código de provincia. */
export const provinciaDe = (codigoPostal) => PROVINCIAS[String(codigoPostal).slice(0, 2)] ?? '';

export const nombreCompleto = (d) =>
  d.tipo === 'juridica' ? d.razonSocial : `${d.nombre} ${d.apellidos}`;
export const apellidosYNombre = (d) =>
  d.tipo === 'juridica' ? d.razonSocial : `${d.apellidos} ${d.nombre}`;
export const domicilioCompleto = (d) => {
  const provincia = provinciaDe(d.codigoPostal);
  return `${d.direccion}, ${d.codigoPostal} ${d.municipio}${provincia === d.municipio ? '' : ` (${provincia})`}`;
};

const vacio = (v) => !String(v ?? '').trim();

function validarDomicilio(d, errores) {
  if (vacio(d.direccion)) errores.direccion = 'Escribe la calle y el número.';
  if (!/^\d{5}$/.test(d.codigoPostal ?? '') || !provinciaDe(d.codigoPostal)) {
    errores.codigoPostal = 'Escribe un código postal español de cinco cifras.';
  }
  if (vacio(d.municipio)) errores.municipio = 'Escribe el municipio.';
}

export function validarDonante(d, otros = []) {
  const errores = {};
  if (d.tipo === 'juridica') {
    if (vacio(d.razonSocial)) errores.razonSocial = 'Escribe la razón social.';
  } else {
    if (vacio(d.nombre)) errores.nombre = 'Escribe el nombre.';
    if (vacio(d.apellidos)) errores.apellidos = 'Escribe los apellidos.';
  }

  const tipo = tipoDeNif(d.nif);
  if (!tipo) {
    errores.nif = 'El NIF no es válido. Revisa las cifras y la letra.';
  } else if (tipo !== d.tipo) {
    errores.nif = d.tipo === 'juridica'
      ? 'Este NIF es de una persona, no de una entidad. Cambia el tipo de donante.'
      : 'Este NIF es de una entidad, no de una persona. Cambia el tipo de donante.';
  } else if (otros.some((o) => o.nif === normalizarNif(d.nif))) {
    errores.nif = 'Ya hay un donante con este NIF.';
  }

  validarDomicilio(d, errores);
  return errores;
}

export function validarEntidad(e) {
  const errores = {};
  if (vacio(e.denominacion)) errores.denominacion = 'Escribe la denominación de la entidad.';
  if (tipoDeNif(e.nif) !== 'juridica') {
    errores.nif = 'El NIF de la entidad no es válido. Empieza por una letra, por ejemplo G.';
  }
  validarDomicilio(e, errores);
  if (vacio(e.finalidad)) errores.finalidad = 'Explica a qué dedica la entidad las donaciones.';
  if (vacio(e.representante)) errores.representante = 'Escribe quién firma los certificados.';
  if (vacio(e.cargo)) errores.cargo = 'Escribe el cargo de quien firma.';
  if (!vacio(e.telefono) && !/^\d{9}$/.test(e.telefono)) {
    errores.telefono = 'Escribe el teléfono con nueve cifras y sin espacios.';
  }
  // Validar logo si se proporciona
  if (e.logo && !vacio(e.logo.data)) {
    const erroresLogo = validarLogo(e.logo);
    Object.assign(errores, erroresLogo);
  }
  // Validar contacto si se proporciona
  if (!vacio(e.contacto)) {
    const erroresCorreo = validarCorreo(e.contacto);
    Object.assign(errores, erroresCorreo);
  }
  return errores;
}

/** Normaliza texto para búsqueda: sin tildes, en minúsculas. */
function normalizar(texto) {
  return String(texto ?? '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();
}

/** Normaliza texto para comparaciones: sin tildes, en minúsculas. Exportada para uso en servicio. */
export const normalizarTexto = normalizar;

/**
 * Filtra donantes por texto de búsqueda en nombre completo.
 * No distingue tildes ni mayúsculas.
 */
export function filtrarDonantes(donantes, busqueda) {
  if (!busqueda.trim()) return donantes;
  const termino = normalizar(busqueda);
  return donantes.filter((d) => normalizar(nombreCompleto(d)).includes(termino));
}

/**
 * Valida un logo para la ficha de entidad.
 * @param {object} logo - Objeto con {data: string (Data URL), alt: string}
 * @returns {object} Objeto de errores {logoData, logoAlt}
 */
export function validarLogo(logo) {
  const errores = {};
  if (!logo || vacio(logo.data)) {
    return errores; // Logo es opcional
  }
  
  // Validar que sea una Data URL
  if (!logo.data.startsWith('data:image/')) {
    errores.logoData = 'El formato del logo no es válido.';
    return errores;
  }
  
  // Validar tipo MIME
  const tipoMime = logo.data.split(';')[0].split(':')[1];
  if (tipoMime !== 'image/png' && tipoMime !== 'image/jpeg') {
    errores.logoData = 'Solo se aceptan imágenes PNG o JPG.';
  }
  
  // Validar tamaño (Data URL en base64, cada 4 caracteres = 3 bytes)
  const base64 = logo.data.split(',')[1];
  if (base64) {
    const tamanioBytes = (base64.length * 3) / 4;
    const tamanioKB = tamanioBytes / 1024;
    if (tamanioKB > 200) {
      errores.logoData = 'El archivo supera 200 KB. Usa una imagen más pequeña.';
    }
  }
  
  // Validar texto alternativo obligatorio
  if (vacio(logo.alt)) {
    errores.logoAlt = 'Escribe un texto alternativo para el logo.';
  }
  
  return errores;
}

/**
 * Valida un correo electrónico.
 * @param {string} email - Correo electrónico
 * @returns {object} Objeto de errores {contacto}
 */
export function validarCorreo(email) {
  const errores = {};
  if (vacio(email)) {
    return errores; // Correo es opcional
  }
  
  // Expresión regular básica para email
  const regexEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!regexEmail.test(email.trim())) {
    errores.contacto = 'Escribe un correo electrónico válido.';
  }
  
  return errores;
}

