import { test } from 'node:test';
import assert from 'node:assert/strict';
import { nifDePrueba, ocultarNif, tipoDeNif } from '../src/js/dominio/nif.js';
import { aCentimos, esFechaISO, euros, fechaLarga, sumarMeses } from '../src/js/dominio/formato.js';

test('R2.2 reconoce NIF, NIE y NIF de entidad, y rechaza los erróneos', () => {
  assert.equal(tipoDeNif('99999999R'), 'fisica');
  assert.equal(tipoDeNif('99.999.999-r'), 'fisica');
  assert.equal(tipoDeNif('X0000000T'), 'fisica');
  assert.equal(tipoDeNif('G00000000'), 'juridica');
  for (const malo of ['99999999A', 'G00000001', '1234', '', null, 'ABCDEFGHI']) assert.equal(tipoDeNif(malo), null);
});

test('los NIF de prueba son siempre válidos', () => {
  for (let i = 0; i < 100; i += 1) {
    assert.equal(tipoDeNif(nifDePrueba('fisica', i)), 'fisica');
    assert.equal(tipoDeNif(nifDePrueba('juridica', i)), 'juridica');
  }
});

test('R9.4 oculta el NIF de las personas, no el de las entidades', () => {
  assert.equal(ocultarNif('99999901N'), '***9990**');
  assert.equal(ocultarNif('G00000000'), 'G00000000');
});

test('R3.2 lee importes en formato español sin perder céntimos', () => {
  assert.equal(aCentimos('1.234,56'), 123456);
  assert.equal(aCentimos('1.234'), 123400);
  assert.equal(aCentimos('50'), 5000);
  assert.equal(aCentimos('50.5'), 5050);
  assert.equal(aCentimos('0,29'), 29);
  assert.equal(aCentimos('19,99 €'), 1999);
  for (const malo of ['', 'abc', '-5', '1,234', '1.23,4', '12.34,56']) assert.equal(aCentimos(malo), null);
  assert.match(euros(123456), /^1\.234,56\s€$/);
});

test('fechas: validez, texto y suma de meses a final de mes', () => {
  assert.equal(esFechaISO('2026-02-29'), false);
  assert.equal(esFechaISO('2024-02-29'), true);
  assert.equal(fechaLarga('2026-12-15'), '15 de diciembre de 2026');
  assert.equal(sumarMeses('2026-01-31', 1), '2026-02-28');
  assert.equal(sumarMeses('2026-12-31', 2), '2027-02-28');
});
