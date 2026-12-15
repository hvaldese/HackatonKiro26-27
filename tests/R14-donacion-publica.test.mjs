import { describe, test } from 'node:test';
import assert from 'node:assert/strict';
import { crearServicio } from '../src/js/datos/servicio.js';
import { crearAlmacen, memoria } from '../src/js/datos/almacen.js';
import { nifDePrueba } from '../src/js/dominio/nif.js';

const entidadValida = {
  denominacion: 'Asociación de Prueba',
  nif: nifDePrueba('juridica', 1),
  direccion: 'Calle Mayor 1',
  codigoPostal: '28001',
  municipio: 'Madrid',
  finalidad: 'Ayuda social',
  representante: 'María García',
  cargo: 'Presidenta',
  acogidaLey49: true,
};

const donanteNuevo = {
  tipo: 'fisica',
  nombre: 'Juan',
  apellidos: 'Pérez López',
  nif: nifDePrueba('fisica', 1),
  direccion: 'Calle Sol 10',
  codigoPostal: '28002',
  municipio: 'Madrid',
};

const donacionValida = {
  importe: 5000, // 50 euros
  formaPago: 'transferencia',
  fecha: '2026-12-15', // Fecha de hoy según el contexto
};

describe('R14.3, R14.5, R14.6: donarPublicamente con NIF nuevo', () => {
  test('crea donante, donación y certificado', () => {
    const servicio = crearServicio(crearAlmacen(memoria()));
    servicio.guardarEntidad(entidadValida, true);
    
    const resultado = servicio.donarPublicamente({
      donante: donanteNuevo,
      donacion: donacionValida,
      consentimientoIrrevocable: true,
      consentimientoDatos: true,
    });
    
    assert.ok(resultado.donante);
    assert.ok(resultado.donacion);
    assert.ok(resultado.certificado);
    assert.equal(resultado.donante.nif, donanteNuevo.nif);
    assert.equal(resultado.donacion.importe, 5000);
    assert.equal(resultado.donacion.irrevocable, true);
    assert.equal(resultado.certificado.tipo, 'individual');
    assert.equal(servicio.estado.donantes.length, 1);
    assert.equal(servicio.estado.donaciones.length, 1);
    assert.equal(servicio.estado.certificados.length, 1);
  });
});

describe('R14.7: NIF existente con nombre y domicilio coincidentes (normalizado)', () => {
  test('acepta donación con tildes y mayúsculas diferentes', () => {
    const servicio = crearServicio(crearAlmacen(memoria()));
    servicio.guardarEntidad(entidadValida, true);
    
    // Primera donación
    servicio.donarPublicamente({
      donante: donanteNuevo,
      donacion: donacionValida,
      consentimientoIrrevocable: true,
      consentimientoDatos: true,
    });
    
    // Segunda donación con nombre y domicilio con tildes y mayúsculas
    const resultado = servicio.donarPublicamente({
      donante: {
        ...donanteNuevo,
        nombre: 'JUAN',
        apellidos: 'Pérez López',
        direccion: 'CALLE SOL 10',
      },
      donacion: { importe: 10000, formaPago: 'tarjeta', fecha: '2026-12-15' },
      consentimientoIrrevocable: true,
      consentimientoDatos: true,
    });
    
    assert.equal(servicio.estado.donantes.length, 1); // No crea donante nuevo
    assert.equal(servicio.estado.donaciones.length, 2);
    assert.equal(resultado.donacion.donanteId, servicio.estado.donantes[0].id);
  });
});

describe('R14.8: NIF existente con nombre o domicilio diferente', () => {
  test('rechaza con mensaje genérico sin revelar datos', () => {
    const servicio = crearServicio(crearAlmacen(memoria()));
    servicio.guardarEntidad(entidadValida, true);
    
    // Primera donación
    servicio.donarPublicamente({
      donante: donanteNuevo,
      donacion: donacionValida,
      consentimientoIrrevocable: true,
      consentimientoDatos: true,
    });
    
    const estadoAntes = structuredClone(servicio.estado);
    
    // Intento con nombre diferente
    assert.throws(
      () => servicio.donarPublicamente({
        donante: { ...donanteNuevo, nombre: 'Pedro' },
        donacion: donacionValida,
        consentimientoIrrevocable: true,
        consentimientoDatos: true,
      }),
      (err) => {
        assert.equal(err.errores.nif, 'No se puede procesar la donación con estos datos. Contacta con la entidad.');
        return true;
      }
    );
    
    // Verificar que no se guardó nada
    assert.deepEqual(servicio.estado.donantes, estadoAntes.donantes);
    assert.deepEqual(servicio.estado.donaciones, estadoAntes.donaciones);
    assert.deepEqual(servicio.estado.certificados, estadoAntes.certificados);
  });
  
  test('rechaza con domicilio diferente con el mismo mensaje', () => {
    const servicio = crearServicio(crearAlmacen(memoria()));
    servicio.guardarEntidad(entidadValida, true);
    
    servicio.donarPublicamente({
      donante: donanteNuevo,
      donacion: donacionValida,
      consentimientoIrrevocable: true,
      consentimientoDatos: true,
    });
    
    const estadoAntes = structuredClone(servicio.estado);
    
    assert.throws(
      () => servicio.donarPublicamente({
        donante: { ...donanteNuevo, direccion: 'Calle Luna 20' },
        donacion: donacionValida,
        consentimientoIrrevocable: true,
        consentimientoDatos: true,
      }),
      (err) => {
        assert.equal(err.errores.nif, 'No se puede procesar la donación con estos datos. Contacta con la entidad.');
        return true;
      }
    );
    
    assert.deepEqual(servicio.estado.donantes, estadoAntes.donantes);
    assert.deepEqual(servicio.estado.donaciones, estadoAntes.donaciones);
  });
});

describe('R14.9: Donante bloqueado', () => {
  test('rechaza con el mismo mensaje genérico', () => {
    const servicio = crearServicio(crearAlmacen(memoria()));
    servicio.guardarEntidad(entidadValida, true);
    
    // Crear donante y bloquearlo
    const donante = servicio.guardarDonante(donanteNuevo, true);
    servicio.registrarDonacion({ donanteId: donante.id, ...donacionValida, fecha: '2025-01-01', irrevocable: true });
    servicio.suprimirDonante(donante.id); // Lo bloquea porque tiene donaciones
    
    const estadoAntes = structuredClone(servicio.estado);
    
    assert.throws(
      () => servicio.donarPublicamente({
        donante: donanteNuevo,
        donacion: donacionValida,
        consentimientoIrrevocable: true,
        consentimientoDatos: true,
      }),
      (err) => {
        assert.equal(err.errores.nif, 'No se puede procesar la donación con estos datos. Contacta con la entidad.');
        return true;
      }
    );
    
    // Verificar que no se creó nada nuevo
    assert.equal(servicio.estado.donaciones.length, estadoAntes.donaciones.length);
    assert.equal(servicio.estado.certificados.length, estadoAntes.certificados.length);
  });
});

describe('R14.12: Validación de datos obligatorios', () => {
  test('rechaza sin consentimiento irrevocable', () => {
    const servicio = crearServicio(crearAlmacen(memoria()));
    servicio.guardarEntidad(entidadValida, true);
    
    assert.throws(
      () => servicio.donarPublicamente({
        donante: donanteNuevo,
        donacion: donacionValida,
        consentimientoIrrevocable: false,
        consentimientoDatos: true,
      }),
      (err) => {
        assert.equal(err.errores.irrevocable, 'Debes confirmar que la donación es irrevocable.');
        return true;
      }
    );
  });
  
  test('rechaza sin consentimiento de datos', () => {
    const servicio = crearServicio(crearAlmacen(memoria()));
    servicio.guardarEntidad(entidadValida, true);
    
    assert.throws(
      () => servicio.donarPublicamente({
        donante: donanteNuevo,
        donacion: donacionValida,
        consentimientoIrrevocable: true,
        consentimientoDatos: false,
      }),
      (err) => {
        assert.ok(err.errores.consentimiento);
        return true;
      }
    );
  });
  
  test('rechaza con NIF inválido', () => {
    const servicio = crearServicio(crearAlmacen(memoria()));
    servicio.guardarEntidad(entidadValida, true);
    
    assert.throws(
      () => servicio.donarPublicamente({
        donante: { ...donanteNuevo, nif: '12345678A' },
        donacion: donacionValida,
        consentimientoIrrevocable: true,
        consentimientoDatos: true,
      }),
      (err) => {
        assert.ok(err.errores.nif);
        return true;
      }
    );
  });
  
  test('rechaza con importe cero', () => {
    const servicio = crearServicio(crearAlmacen(memoria()));
    servicio.guardarEntidad(entidadValida, true);
    
    assert.throws(
      () => servicio.donarPublicamente({
        donante: donanteNuevo,
        donacion: { importe: 0, formaPago: 'transferencia' },
        consentimientoIrrevocable: true,
        consentimientoDatos: true,
      }),
      (err) => {
        assert.ok(err.errores.importe);
        return true;
      }
    );
  });
});

describe('R14.12: Atomicidad - no guarda nada si falla', () => {
  test('no deja estado inconsistente tras error de validación', () => {
    const servicio = crearServicio(crearAlmacen(memoria()));
    servicio.guardarEntidad(entidadValida, true);
    
    const estadoAntes = structuredClone(servicio.estado);
    
    // Intento con datos inválidos
    try {
      servicio.donarPublicamente({
        donante: { ...donanteNuevo, nif: 'INVALIDO' },
        donacion: donacionValida,
        consentimientoIrrevocable: true,
        consentimientoDatos: true,
      });
    } catch {
      // Se espera que falle
    }
    
    // Verificar que no se guardó nada
    assert.deepEqual(servicio.estado.donantes, estadoAntes.donantes);
    assert.deepEqual(servicio.estado.donaciones, estadoAntes.donaciones);
    assert.deepEqual(servicio.estado.certificados, estadoAntes.certificados);
  });
});
