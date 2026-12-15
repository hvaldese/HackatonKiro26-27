import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { calcularDeduccionIRPF, esRecurrente, minimoParaRecurrencia, porcentajeModelo182 } from '../src/js/dominio/deduccion.js';
import { aLatin1, filasDeclarables, generarCsv182, generarFichero182, normalizarTexto } from '../src/js/dominio/modelo182.js';

const demo = JSON.parse(readFileSync(new URL('../data/datos-demo.json', import.meta.url)));
const deducir = (importe, extra) => calcularDeduccionIRPF({ importe, ejercicio: 2026, ...extra }).deduccion;

test('R7.1 aplica el 80 % hasta 250 € y el 40 % o 45 % al resto', () => {
  assert.equal(deducir(10000), 8000);
  assert.equal(deducir(25000), 20000);
  assert.equal(deducir(45000), 28000);
  assert.equal(deducir(45000, { recurrente: true }), 29000);
});

test('R7.2 limita la base al 10 % de la base liquidable', () => {
  const r = calcularDeduccionIRPF({ importe: 300000, baseLiquidable: 2000000, ejercicio: 2026 });
  assert.equal(r.base, 200000);
  assert.equal(r.excedeLimite, true);
  assert.equal(r.deduccion, 20000 + 70000);
});

test('R7.1 no calcula ejercicios con otra normativa', () => {
  assert.throws(() => calcularDeduccionIRPF({ importe: 100, ejercicio: 2023 }), RangeError);
});

test('R7.3 recurrente: dos años previos y sin bajar ninguno', () => {
  assert.equal(esRecurrente({ 2024: 100, 2025: 100, 2026: 100 }, 2026), true);
  assert.equal(esRecurrente({ 2024: 200, 2025: 100, 2026: 300 }, 2026), false);
  assert.equal(esRecurrente({ 2024: 100, 2025: 200, 2026: 150 }, 2026), false);
  assert.equal(esRecurrente({ 2025: 100, 2026: 100 }, 2026), false);
  assert.equal(minimoParaRecurrencia({ 2024: 100, 2025: 200 }, 2026), 200);
  assert.equal(minimoParaRecurrencia({ 2025: 200 }, 2026), null);
});

test('R8 porcentaje del modelo 182 según importe, tipo y recurrencia', () => {
  assert.equal(porcentajeModelo182('fisica', 25000, true), 80);
  assert.equal(porcentajeModelo182('fisica', 25001, false), 40);
  assert.equal(porcentajeModelo182('fisica', 25001, true), 45);
  assert.equal(porcentajeModelo182('juridica', 25000, false), 40);
  assert.equal(porcentajeModelo182('juridica', 25000, true), 50);
});

test('R8 el fichero 182 respeta las posiciones del diseño de registro', () => {
  const filas = filasDeclarables(2026, demo.donantes, demo.donaciones);
  const [declarante, ...declarados] = generarFichero182(2026, demo.entidad, filas).trimEnd().split('\r\n');
  const campo = (linea, desde, hasta = desde) => linea.slice(desde - 1, hasta);

  assert.equal(declarante.length, 250);
  assert.equal(campo(declarante, 1, 8), '11822026');
  assert.equal(campo(declarante, 9, 17), demo.entidad.nif);
  assert.equal(campo(declarante, 58), 'T');
  assert.equal(Number(campo(declarante, 136, 144)), declarados.length);
  assert.equal(Number(campo(declarante, 145, 159)), filas.reduce((t, f) => t + f.total, 0));
  assert.equal(campo(declarante, 160), '1');

  const nuria = declarados.find((l) => campo(l, 36, 75).startsWith('MUESTRA IÑIGUEZ NURIA'));
  assert.equal(nuria.length, 250);
  assert.equal(campo(nuria, 76, 78), '22A');
  assert.equal(campo(nuria, 79, 83), '04000'); // bajó en 2025, no es recurrente
  assert.equal(campo(nuria, 84, 96), '0000000060000');
  assert.equal(campo(nuria, 105), 'F');
  assert.equal(campo(nuria, 132), '2');

  const lucia = declarados.find((l) => campo(l, 36, 75).startsWith('PRUEBA CIERZO LUCIA'));
  assert.equal(campo(lucia, 79, 83), '04500');
  assert.equal(campo(lucia, 132), '1');
});

test('textos del 182: sin tildes, con Ñ en un solo byte', () => {
  assert.equal(normalizarTexto('Íñiguez, S.L.'), 'IÑIGUEZ S L');
  assert.deepEqual([...aLatin1('Ñ')], [0xd1]);
});

test('el CSV neutraliza fórmulas de hoja de cálculo', () => {
  const donante = { tipo: 'juridica', razonSocial: '=SUMA(A1)', nif: 'B00000018', codigoPostal: '50001' };
  assert.match(generarCsv182(2026, [{ donante, total: 100, porcentaje: 40, recurrente: false }]), /"'=SUMA\(A1\)"/);
});

test('R10 los datos de demostración usan solo rangos de NIF de prueba', () => {
  for (const { nif } of [...demo.donantes, demo.entidad]) assert.match(nif, /^(999999\d\d[A-Z]|[A-Z]00\d{6})$/);
});
