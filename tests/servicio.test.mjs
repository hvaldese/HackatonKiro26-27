import { beforeEach, test } from 'node:test';
import assert from 'node:assert/strict';
import { crearAlmacen, memoria } from '../src/js/datos/almacen.js';
import { crearServicio, ErrorValidacion } from '../src/js/datos/servicio.js';
import { menciones } from '../src/js/dominio/certificados.js';

const HOY = '2026-12-15';
const ENTIDAD = {
  denominacion: 'Entidad de Prueba', nif: 'G00000000', direccion: 'Calle Falsa, 1', codigoPostal: '50001',
  municipio: 'Zaragoza', telefono: '', finalidad: 'Ayuda alimentaria.', representante: 'Ana Ejemplo',
  cargo: 'Presidenta', acogidaLey49: true, fechaAcogida: '2020-01-01',
};
const PERSONA = {
  tipo: 'fisica', nombre: 'Eva', apellidos: 'Prueba Muñoz', razonSocial: '', nif: '99999999R',
  direccion: 'Calle Falsa, 2', codigoPostal: '22001', municipio: 'Huesca',
};
const donacion = (extra = {}) => ({ donanteId: 'P0001', fecha: '2026-05-01', importe: 10000, formaPago: 'bizum', irrevocable: true, ...extra });
const conError = (campo) => (e) => e instanceof ErrorValidacion && campo in e.errores;

let soporte;
let s;
beforeEach(() => {
  soporte = memoria();
  s = crearServicio(crearAlmacen(soporte), { hoy: () => HOY });
  s.guardarEntidad(ENTIDAD, true);
  s.guardarDonante(PERSONA, true);
});

test('R1 la ficha de la entidad se valida y se conserva al volver a abrir', () => {
  assert.throws(() => s.guardarEntidad({ ...ENTIDAD, nif: '99999999R' }, true), conError('nif'));
  const otra = crearServicio(crearAlmacen(soporte));
  assert.equal(otra.estado.entidad.denominacion, 'Entidad de Prueba');
});

test('R2 alta de donantes: sin duplicados y con el tipo correcto', () => {
  assert.throws(() => s.guardarDonante(PERSONA, true), conError('nif'));
  assert.throws(() => s.guardarDonante({ ...PERSONA, nif: 'B00000018', tipo: 'fisica' }, true), conError('nif'));
  assert.throws(() => s.guardarDonante({ ...PERSONA, nif: '99999998T', codigoPostal: '99000' }, true), conError('codigoPostal'));
});

test('R9.2 sin consentimiento no se guarda; con él queda la versión aceptada', () => {
  assert.throws(() => s.guardarDonante({ ...PERSONA, nif: '99999990S' }, false), conError('consentimiento'));
  assert.equal(s.estado.donantes.length, 1);
  assert.deepEqual(s.donante('P0001').consentimiento, { version: '1.0', fecha: HOY });
});

test('R3 donaciones: rechaza importe cero, fecha futura y forma de pago desconocida', () => {
  assert.throws(() => s.registrarDonacion(donacion({ importe: 0 })), conError('importe'));
  assert.throws(() => s.registrarDonacion(donacion({ importe: null })), conError('importe'));
  assert.throws(() => s.registrarDonacion(donacion({ fecha: '2026-12-16' })), conError('fecha'));
  assert.throws(() => s.registrarDonacion(donacion({ formaPago: 'trueque' })), conError('formaPago'));
  assert.equal(s.estado.donaciones.length, 0);
});

test('R4 el certificado individual lleva todo lo que exige el artículo 24', () => {
  const c = s.emitirIndividual(s.registrarDonacion(donacion()).id);
  assert.equal(c.numero, '2026/0001');
  assert.equal(c.entidad.nif, 'G00000000');
  assert.equal(c.donante.nif, '99999999R');
  assert.equal(c.donante.nombre, 'Eva Prueba Muñoz');
  assert.deepEqual([c.donaciones[0].fecha, c.total], ['2026-05-01', 10000]);
  const texto = menciones(c).join(' ');
  assert.match(texto, /beneficiarias del mecenazgo.*artículo 16 de la Ley 49\/2002/);
  assert.match(texto, /carácter irrevocable/);
  assert.match(texto, /ayuda alimentaria\./);
});

test('R4.3 no se emite si la entidad no está acogida o la donación no es irrevocable', () => {
  const dudosa = s.registrarDonacion(donacion({ irrevocable: false }));
  assert.throws(() => s.emitirIndividual(dudosa.id), /irrevocable/);
  s.confirmarIrrevocable(dudosa.id);
  s.guardarEntidad({ ...ENTIDAD, acogidaLey49: false }, true);
  assert.throws(() => s.emitirIndividual(dudosa.id), /Ley 49\/2002/);
  assert.equal(s.estado.certificados.length, 0);
});

test('R4.4 un certificado emitido no cambia aunque cambie la ficha, ni se duplica', () => {
  const d = s.registrarDonacion(donacion());
  const c = s.emitirIndividual(d.id);
  s.guardarDonante({ ...PERSONA, apellidos: 'Otro Apellido' }, true, 'P0001');
  assert.equal(s.certificado(c.id).donante.nombre, 'Eva Prueba Muñoz');
  assert.equal(s.emitirIndividual(d.id).id, c.id);
});

test('R4.5 una donación certificada no se elimina sin anular antes; el número no se reutiliza', () => {
  const d = s.registrarDonacion(donacion());
  const c = s.emitirIndividual(d.id);
  assert.throws(() => s.eliminarDonacion(d.id), conError('donacion'));
  s.anularCertificado(c.id);
  assert.equal(s.emitirIndividual(d.id).numero, '2026/0002');
});

test('R5 el certificado anual agrupa solo el ejercicio y sustituye al anterior si hay cambios', () => {
  s.registrarDonacion(donacion());
  s.registrarDonacion(donacion({ fecha: '2025-12-31' }));
  const primero = s.emitirAnual('P0001', 2026);
  assert.equal(primero.total, 10000);
  assert.equal(s.emitirAnual('P0001', 2026).id, primero.id);
  s.registrarDonacion(donacion({ fecha: '2026-08-01', importe: 2550 }));
  const segundo = s.emitirAnual('P0001', 2026);
  assert.equal(segundo.total, 12550);
  assert.equal(s.certificado(primero.id).estado, 'anulado');
  assert.throws(() => s.emitirAnual('P0001', 2020), /No hay donaciones/);
});

test('R6 las donaciones periódicas proponen los cobros vencidos y no los repiten', () => {
  s.crearPlan({ donanteId: 'P0001', importe: 2000, formaPago: 'domiciliacion', periodicidad: 'mensual', inicio: '2026-10-31', irrevocable: true });
  const [plan] = s.estado.planes;
  assert.deepEqual(s.pendientesDe(plan), ['2026-10-31', '2026-11-30']);
  assert.equal(s.registrarCobros(plan.id), 2);
  assert.equal(s.registrarCobros(plan.id), 0);
  s.eliminarDonacion(s.estado.donaciones[0].id);
  assert.deepEqual(s.pendientesDe(s.estado.planes[0]), []);
});

test('R9.5 supresión: borra a quien no ha donado y bloquea a quien sí', () => {
  const otra = s.guardarDonante({ ...PERSONA, nif: '99999990S' }, true);
  assert.equal(s.suprimirDonante(otra.id), 'borrado');
  s.registrarDonacion(donacion());
  assert.equal(s.suprimirDonante('P0001'), 'bloqueado');
  assert.throws(() => s.registrarDonacion(donacion()), conError('donanteId'));
  assert.equal(s.exportarDonante('P0001').donaciones.length, 1);
});

test('un archivo con otro formato no estropea los datos', () => {
  assert.throws(() => s.cargar({ hola: 1 }));
  assert.equal(s.estado.donantes.length, 1);
});
