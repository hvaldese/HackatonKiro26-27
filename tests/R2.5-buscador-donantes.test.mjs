import { test } from 'node:test';
import assert from 'node:assert/strict';
import { filtrarDonantes } from '../src/js/dominio/donantes.js';

const donantes = [
  { tipo: 'fisica', nombre: 'María', apellidos: 'García López', nif: '99999901N' },
  { tipo: 'fisica', nombre: 'José', apellidos: 'Martínez Pérez', nif: '99999902M' },
  { tipo: 'fisica', nombre: 'Ana', apellidos: 'Rodríguez Sánchez', nif: '99999903P' },
  { tipo: 'juridica', razonSocial: 'Fundación Ayuda Social', nif: 'G00000001' },
];

test('R2.5 el buscador muestra solo los nombres que coincidan', () => {
  assert.equal(filtrarDonantes(donantes, 'garcía').length, 1);
  assert.equal(filtrarDonantes(donantes, 'garcía')[0].apellidos, 'García López');
  assert.equal(filtrarDonantes(donantes, 'martínez').length, 1);
  assert.equal(filtrarDonantes(donantes, 'fundación').length, 1);
  assert.equal(filtrarDonantes(donantes, 'rodriguez').length, 1);
  assert.equal(filtrarDonantes(donantes, 'pérez').length, 1);
});

test('R2.5 el buscador no distingue tildes', () => {
  assert.equal(filtrarDonantes(donantes, 'garcia').length, 1);
  assert.equal(filtrarDonantes(donantes, 'maría')[0].nombre, 'María');
  assert.equal(filtrarDonantes(donantes, 'maria')[0].nombre, 'María');
  assert.equal(filtrarDonantes(donantes, 'martinez').length, 1);
  assert.equal(filtrarDonantes(donantes, 'perez').length, 1);
  assert.equal(filtrarDonantes(donantes, 'rodríguez').length, 1);
  assert.equal(filtrarDonantes(donantes, 'rodriguez').length, 1);
  assert.equal(filtrarDonantes(donantes, 'fundacion').length, 1);
});

test('R2.5 el buscador no distingue mayúsculas', () => {
  assert.equal(filtrarDonantes(donantes, 'GARCÍA').length, 1);
  assert.equal(filtrarDonantes(donantes, 'García').length, 1);
  assert.equal(filtrarDonantes(donantes, 'garcía').length, 1);
  assert.equal(filtrarDonantes(donantes, 'MARTÍNEZ').length, 1);
  assert.equal(filtrarDonantes(donantes, 'FUNDACIÓN').length, 1);
});

test('R2.5 con búsqueda vacía devuelve todos', () => {
  assert.equal(filtrarDonantes(donantes, '').length, 4);
  assert.equal(filtrarDonantes(donantes, '   ').length, 4);
});

test('R2.5 sin coincidencias devuelve lista vacía', () => {
  assert.equal(filtrarDonantes(donantes, 'xyz').length, 0);
  assert.equal(filtrarDonantes(donantes, 'González').length, 0);
});
