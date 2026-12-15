// Operaciones de la aplicación. Une las reglas (dominio) con el almacén.
// Las vistas solo hablan con este módulo: nunca modifican los datos directamente.
import { crearCertificado, impedimentos, siguienteNumero } from '../dominio/certificados.js';
import { cobrosPendientes, validarDonacion, validarPlan } from '../dominio/donaciones.js';
import { validarDonante, validarEntidad, normalizarTexto } from '../dominio/donantes.js';
import { ejercicioDe, hoyISO } from '../dominio/formato.js';
import { normalizarNif } from '../dominio/nif.js';
import { esEstadoValido, estadoVacio } from './almacen.js';

export const VERSION_PRIVACIDAD = '1.0';

export class ErrorValidacion extends Error {
  constructor(errores) {
    super(Object.values(errores).join(' '));
    this.errores = errores;
  }
}

const exigir = (errores) => {
  if (Object.keys(errores).length) throw new ErrorValidacion(errores);
};
const limpiar = (objeto) => Object.fromEntries(
  Object.entries(objeto).map(([k, v]) => [k, typeof v === 'string' ? v.trim() : v]),
);
const siguienteId = (lista, prefijo) =>
  prefijo + String(Math.max(0, ...lista.map((x) => Number(x.id.slice(prefijo.length)))) + 1).padStart(4, '0');

export function crearServicio(almacen, { hoy = hoyISO } = {}) {
  let estado = almacen.leer();

  /** Trabaja sobre una copia: si algo falla, los datos quedan como estaban. */
  function cambiar(operacion) {
    const copia = structuredClone(estado);
    const resultado = operacion(copia);
    almacen.guardar(copia);
    estado = copia;
    return resultado;
  }
  const buscar = (lista, id) => lista.find((x) => x.id === id);
  const consentimiento = () => ({ version: VERSION_PRIVACIDAD, fecha: hoy() });
  const faltaConsentimiento = 'Marca la casilla para confirmar que se ha informado y se aceptan las condiciones.';

  const certificadoDe = (donacionId, s = estado) => s.certificados.find(
    (c) => c.tipo === 'individual' && c.estado === 'vigente' && c.donaciones[0].id === donacionId,
  );
  const certificadosCon = (donacionId, s = estado) => s.certificados.filter(
    (c) => c.estado === 'vigente' && c.donaciones.some((d) => d.id === donacionId),
  );

  function emitir(s, tipo, donanteId, donaciones) {
    const donante = buscar(s.donantes, donanteId);
    const motivos = impedimentos({ entidad: s.entidad, donante, donaciones });
    if (motivos.length) throw new ErrorValidacion({ certificado: motivos.join(' ') });
    const certificado = crearCertificado({
      tipo, donante, donaciones, entidad: s.entidad, fechaEmision: hoy(),
      numero: siguienteNumero(s.certificados, ejercicioDe(hoy())),
    });
    certificado.id = siguienteId(s.certificados, 'C');
    s.certificados.push(certificado);
    return certificado;
  }

  return {
    get estado() { return estado; },
    hoy,

    // --- Entidad ---
    guardarEntidad(datos, acepta) {
      const { logo, ...restoDatos } = datos;
      const entidad = { ...limpiar(restoDatos), nif: normalizarNif(restoDatos.nif) };
      
      // Manejar el logo:
      // - Si logo es undefined, conservar el actual
      // - Si logo es null, eliminar el guardado
      // - Si logo es un objeto, validarlo y usarlo
      if (logo !== undefined) {
        if (logo === null) {
          // Eliminar el logo
          delete entidad.logo;
        } else if (logo && logo.data) {
          // Validar y guardar el nuevo logo
          entidad.logo = { data: logo.data, alt: (logo.alt || '').trim() };
        }
      } else if (estado.entidad?.logo) {
        // Conservar el logo actual si no se proporciona uno nuevo
        entidad.logo = estado.entidad.logo;
      }
      
      const errores = validarEntidad(entidad);
      if (!acepta) errores.consentimiento = faltaConsentimiento;
      exigir(errores);
      cambiar((s) => { s.entidad = { ...entidad, consentimiento: consentimiento() }; });
    },

    // --- Donantes ---
    donante: (id) => buscar(estado.donantes, id),
    guardarDonante(datos, acepta, id = null) {
      const donante = { ...limpiar(datos), nif: normalizarNif(datos.nif) };
      const errores = validarDonante(donante, estado.donantes.filter((d) => d.id !== id));
      if (!acepta) errores.consentimiento = faltaConsentimiento;
      exigir(errores);
      return cambiar((s) => {
        const nuevo = {
          ...donante, id: id ?? siguienteId(s.donantes, 'P'),
          bloqueado: false, consentimiento: consentimiento(),
        };
        if (id) s.donantes[s.donantes.findIndex((d) => d.id === id)] = nuevo;
        else s.donantes.push(nuevo);
        return nuevo;
      });
    },
    donacionesDe: (donanteId) => estado.donaciones
      .filter((d) => d.donanteId === donanteId)
      .sort((a, b) => b.fecha.localeCompare(a.fecha)),
    /** Derecho de acceso y portabilidad: todo lo que guardamos de una persona. */
    exportarDonante: (id) => ({
      donante: buscar(estado.donantes, id),
      donaciones: estado.donaciones.filter((d) => d.donanteId === id),
      donacionesPeriodicas: estado.planes.filter((p) => p.donanteId === id),
      certificados: estado.certificados.filter((c) => c.donanteId === id),
    }),
    /**
     * Derecho de supresión. Sin donaciones se borra; con donaciones hay
     * obligaciones fiscales, así que se bloquea (art. 32 de la LOPDGDD).
     */
    suprimirDonante(id) {
      const tieneDonaciones = estado.donaciones.some((d) => d.donanteId === id)
        || estado.certificados.some((c) => c.donanteId === id);
      return cambiar((s) => {
        s.planes = s.planes.filter((p) => p.donanteId !== id);
        if (tieneDonaciones) {
          buscar(s.donantes, id).bloqueado = true;
          return 'bloqueado';
        }
        s.donantes = s.donantes.filter((d) => d.id !== id);
        return 'borrado';
      });
    },

    // --- Donaciones ---
    registrarDonacion(datos) {
      const donacion = limpiar(datos);
      const errores = validarDonacion(donacion, hoy());
      const donante = buscar(estado.donantes, donacion.donanteId);
      if (donacion.donanteId && (!donante || donante.bloqueado)) {
        errores.donanteId = 'Este donante no está disponible.';
      }
      exigir(errores);
      return cambiar((s) => {
        const nueva = { ...donacion, irrevocable: Boolean(donacion.irrevocable), id: siguienteId(s.donaciones, 'D') };
        s.donaciones.push(nueva);
        return nueva;
      });
    },
    
    /**
     * Recibe una donación pública con datos del donante y del pago.
     * Valida, busca NIF duplicado comparando nombre y domicilio normalizados,
     * crea donante + donación si procede, y emite certificado automáticamente.
     * @param {object} datos - {donante: {tipo, nombre, apellidos, razonSocial, nif, direccion, codigoPostal, municipio}, donacion: {importe, formaPago, fecha}, consentimientoIrrevocable: boolean, consentimientoDatos: boolean}
     * @returns {object} {certificado, donante, donacion}
     */
    donarPublicamente(datos) {
      // Validar presencia de consentimientos
      const errores = {};
      if (!datos.consentimientoIrrevocable) {
        errores.consentimientoIrrevocable = 'Debes confirmar que la donación es irrevocable.';
      }
      if (!datos.consentimientoDatos) {
        errores.consentimientoDatos = faltaConsentimiento;
      }
      
      // Validar datos del donante
      const donanteLimpio = limpiar(datos.donante);
      donanteLimpio.nif = normalizarNif(donanteLimpio.nif);
      const erroresDonante = validarDonante(donanteLimpio, []);
      Object.keys(erroresDonante).forEach((k) => { errores[`donante.${k}`] = erroresDonante[k]; });
      
      // Validar datos de la donación
      const donacionLimpia = limpiar(datos.donacion);
      const erroresDonacion = validarDonacion({ ...donacionLimpia, donanteId: 'temporal' }, hoy());
      delete erroresDonacion.donanteId; // No aplica aquí
      Object.keys(erroresDonacion).forEach((k) => { errores[`donacion.${k}`] = erroresDonacion[k]; });
      
      exigir(errores);
      
      // Buscar NIF duplicado con validación de identidad
      return cambiar((s) => {
        const donanteExistente = s.donantes.find((d) => d.nif === donanteLimpio.nif);
        
        if (donanteExistente) {
          // Verificar que nombre y domicilio coinciden (normalizado)
          const nombreExistenteNorm = normalizarTexto(
            donanteExistente.tipo === 'juridica' 
              ? donanteExistente.razonSocial 
              : `${donanteExistente.nombre} ${donanteExistente.apellidos}`
          );
          const nombreNuevoNorm = normalizarTexto(
            donanteLimpio.tipo === 'juridica'
              ? donanteLimpio.razonSocial
              : `${donanteLimpio.nombre} ${donanteLimpio.apellidos}`
          );
          
          const domicilioExistenteNorm = normalizarTexto(
            `${donanteExistente.direccion} ${donanteExistente.codigoPostal} ${donanteExistente.municipio}`
          );
          const domicilioNuevoNorm = normalizarTexto(
            `${donanteLimpio.direccion} ${donanteLimpio.codigoPostal} ${donanteLimpio.municipio}`
          );
          
          if (nombreExistenteNorm !== nombreNuevoNorm || domicilioExistenteNorm !== domicilioNuevoNorm) {
            throw new ErrorValidacion({
              'donante.nif': 'Ya existe un donante con este NIF y datos diferentes. No se puede procesar la donación.',
            });
          }
          
          // Verificar que no esté bloqueado
          if (donanteExistente.bloqueado) {
            throw new ErrorValidacion({
              'donante.nif': 'Este NIF está bloqueado. Contacta con la entidad.',
            });
          }
          
          // Usar donante existente
          const donacion = {
            id: siguienteId(s.donaciones, 'D'),
            donanteId: donanteExistente.id,
            fecha: donacionLimpia.fecha || hoy(),
            importe: donacionLimpia.importe,
            formaPago: donacionLimpia.formaPago,
            irrevocable: true,
          };
          s.donaciones.push(donacion);
          
          // Emitir certificado automáticamente
          const certificado = emitir(s, 'individual', donanteExistente.id, [donacion]);
          
          return { certificado, donante: donanteExistente, donacion };
        }
        
        // Crear nuevo donante
        const nuevoDonante = {
          ...donanteLimpio,
          id: siguienteId(s.donantes, 'P'),
          bloqueado: false,
          consentimiento: consentimiento(),
        };
        s.donantes.push(nuevoDonante);
        
        // Crear donación
        const donacion = {
          id: siguienteId(s.donaciones, 'D'),
          donanteId: nuevoDonante.id,
          fecha: donacionLimpia.fecha || hoy(),
          importe: donacionLimpia.importe,
          formaPago: donacionLimpia.formaPago,
          irrevocable: true,
        };
        s.donaciones.push(donacion);
        
        // Emitir certificado automáticamente
        const certificado = emitir(s, 'individual', nuevoDonante.id, [donacion]);
        
        return { certificado, donante: nuevoDonante, donacion };
      });
    },
    
    confirmarIrrevocable(id) {
      cambiar((s) => { buscar(s.donaciones, id).irrevocable = true; });
    },
    eliminarDonacion(id) {
      if (certificadosCon(id).length) {
        throw new ErrorValidacion({ donacion: 'Esta donación ya está certificada. Anula antes el certificado.' });
      }
      cambiar((s) => {
        const donacion = buscar(s.donaciones, id);
        const plan = buscar(s.planes, donacion.planId);
        // Si venía de un plan, la fecha no debe volver a salir como pendiente.
        if (plan) plan.descartadas = [...(plan.descartadas ?? []), donacion.fecha];
        s.donaciones = s.donaciones.filter((d) => d.id !== id);
      });
    },

    // --- Donaciones periódicas ---
    crearPlan(datos) {
      const plan = limpiar(datos);
      const errores = validarPlan(plan);
      const donante = buscar(estado.donantes, plan.donanteId);
      if (plan.donanteId && (!donante || donante.bloqueado)) errores.donanteId = 'Este donante no está disponible.';
      exigir(errores);
      cambiar((s) => { s.planes.push({ ...plan, id: siguienteId(s.planes, 'R'), activo: true }); });
    },
    pendientesDe: (plan) => cobrosPendientes(plan, estado.donaciones, hoy()),
    registrarCobros(planId) {
      return cambiar((s) => {
        const plan = buscar(s.planes, planId);
        const fechas = cobrosPendientes(plan, s.donaciones, hoy());
        fechas.forEach((fecha) => s.donaciones.push({
          id: siguienteId(s.donaciones, 'D'), donanteId: plan.donanteId, planId, fecha,
          importe: plan.importe, formaPago: plan.formaPago, irrevocable: Boolean(plan.irrevocable),
        }));
        return fechas.length;
      });
    },
    terminarPlan(planId) { cambiar((s) => { buscar(s.planes, planId).activo = false; }); },

    // --- Certificados ---
    certificado: (id) => buscar(estado.certificados, id),
    certificadoDe,
    emitirIndividual(donacionId) {
      const existente = certificadoDe(donacionId);
      if (existente) return existente;
      const donacion = buscar(estado.donaciones, donacionId);
      return cambiar((s) => emitir(s, 'individual', donacion.donanteId, [donacion]));
    },
    /** Si ya hay uno con las mismas donaciones lo devuelve; si han cambiado, lo sustituye. */
    emitirAnual(donanteId, ejercicio) {
      const donaciones = estado.donaciones.filter(
        (d) => d.donanteId === donanteId && d.irrevocable && ejercicioDe(d.fecha) === ejercicio,
      );
      const anterior = estado.certificados.find((c) => c.tipo === 'anual' && c.estado === 'vigente'
        && c.donanteId === donanteId && c.ejercicio === ejercicio);
      const ids = (lista) => lista.map((d) => d.id).sort().join();
      if (anterior && ids(anterior.donaciones) === ids(donaciones)) return anterior;
      return cambiar((s) => {
        const nuevo = emitir(s, 'anual', donanteId, donaciones);
        if (anterior) {
          Object.assign(buscar(s.certificados, anterior.id), {
            estado: 'anulado', motivo: `Sustituido por el certificado ${nuevo.numero}`,
          });
        }
        return nuevo;
      });
    },
    anularCertificado(id) {
      cambiar((s) => {
        Object.assign(buscar(s.certificados, id), { estado: 'anulado', motivo: `Anulado el ${hoy()}` });
      });
    },

    // --- Datos completos ---
    cargar(datos) {
      if (!esEstadoValido(datos)) throw new Error('El archivo no tiene el formato de Recibí.');
      cambiar((s) => { Object.assign(s, structuredClone(datos)); });
    },
    borrarTodo() {
      almacen.borrar();
      estado = estadoVacio();
    },
  };
}


