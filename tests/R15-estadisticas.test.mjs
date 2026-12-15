// R15: Estadísticas de donaciones por ejercicio
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { crearAlmacen, memoria } from '../src/js/datos/almacen.js';
import { crearServicio } from '../src/js/datos/servicio.js';
import { estadisticasEjercicio } from '../src/js/dominio/donaciones.js';
import { nifDePrueba } from '../src/js/dominio/nif.js';

const entidadCompleta = {
  denominacion: 'ONG Test',
  nif: nifDePrueba('juridica', 1),
  direccion: 'Calle Test 1',
  codigoPostal: '28001',
  municipio: 'Madrid',
  finalidad: 'Ayuda social',
  representante: 'María García',
  cargo: 'Presidenta',
  consentimiento: true,
  acogidaLey49: true,
};

describe('R15.2-R15.7 — Estadísticas de ejercicio', () => {
  it('R15.2 — calcula el total recaudado en el ejercicio', () => {
    const servicio = crearServicio(crearAlmacen(memoria()));
    servicio.guardarEntidad(entidadCompleta, true);
    
    const d1 = servicio.guardarDonante({ tipo: 'fisica', nif: nifDePrueba('fisica', 10), nombre: 'Ana', apellidos: 'García', direccion: 'Calle A', codigoPostal: '28001', municipio: 'Madrid' }, true);
    const d2 = servicio.guardarDonante({ tipo: 'fisica', nif: nifDePrueba('fisica', 11), nombre: 'Luis', apellidos: 'Pérez', direccion: 'Calle B', codigoPostal: '28002', municipio: 'Madrid' }, true);
    
    servicio.registrarDonacion({ donanteId: d1.id, importe: 50_00, formaPago: 'transferencia', fecha: '2026-03-15', irrevocable: true });
    servicio.registrarDonacion({ donanteId: d2.id, importe: 100_00, formaPago: 'tarjeta', fecha: '2026-06-20', irrevocable: true });
    servicio.registrarDonacion({ donanteId: d1.id, importe: 25_00, formaPago: 'bizum', fecha: '2025-12-10', irrevocable: true });
    
    const estadisticas = estadisticasEjercicio(servicio.estado.donaciones, servicio.estado.donantes, 2026);
    
    assert.equal(estadisticas.total, 150_00);
  });
  
  it('R15.3 — calcula el número de donantes únicos', () => {
    const servicio = crearServicio(crearAlmacen(memoria()));
    servicio.guardarEntidad(entidadCompleta, true);
    
    const d1 = servicio.guardarDonante({ tipo: 'fisica', nif: nifDePrueba('fisica', 10), nombre: 'Ana', apellidos: 'García', direccion: 'Calle A', codigoPostal: '28001', municipio: 'Madrid' }, true);
    const d2 = servicio.guardarDonante({ tipo: 'fisica', nif: nifDePrueba('fisica', 11), nombre: 'Luis', apellidos: 'Pérez', direccion: 'Calle B', codigoPostal: '28002', municipio: 'Madrid' }, true);
    
    servicio.registrarDonacion({ donanteId: d1.id, importe: 50_00, formaPago: 'transferencia', fecha: '2026-03-15', irrevocable: true });
    servicio.registrarDonacion({ donanteId: d1.id, importe: 30_00, formaPago: 'bizum', fecha: '2026-06-20', irrevocable: true });
    servicio.registrarDonacion({ donanteId: d2.id, importe: 100_00, formaPago: 'tarjeta', fecha: '2026-09-10', irrevocable: true });
    
    const estadisticas = estadisticasEjercicio(servicio.estado.donaciones, servicio.estado.donantes, 2026);
    
    assert.equal(estadisticas.numeroDonantes, 2);
  });
  
  it('R15.4 — calcula la donación media', () => {
    const servicio = crearServicio(crearAlmacen(memoria()));
    servicio.guardarEntidad(entidadCompleta, true);
    
    const d1 = servicio.guardarDonante({ tipo: 'fisica', nif: nifDePrueba('fisica', 10), nombre: 'Ana', apellidos: 'García', direccion: 'Calle A', codigoPostal: '28001', municipio: 'Madrid' }, true);
    const d2 = servicio.guardarDonante({ tipo: 'fisica', nif: nifDePrueba('fisica', 11), nombre: 'Luis', apellidos: 'Pérez', direccion: 'Calle B', codigoPostal: '28002', municipio: 'Madrid' }, true);
    
    servicio.registrarDonacion({ donanteId: d1.id, importe: 50_00, formaPago: 'transferencia', fecha: '2026-03-15', irrevocable: true });
    servicio.registrarDonacion({ donanteId: d2.id, importe: 100_00, formaPago: 'tarjeta', fecha: '2026-06-20', irrevocable: true });
    
    const estadisticas = estadisticasEjercicio(servicio.estado.donaciones, servicio.estado.donantes, 2026);
    
    // Media = 150 / 2 = 75
    assert.equal(estadisticas.media, 75_00);
  });
  
  it('R15.5 — cuenta donantes recurrentes', () => {
    const servicio = crearServicio(crearAlmacen(memoria()));
    servicio.guardarEntidad(entidadCompleta, true);
    
    const d1 = servicio.guardarDonante({ tipo: 'fisica', nif: nifDePrueba('fisica', 10), nombre: 'Ana', apellidos: 'García', direccion: 'Calle A', codigoPostal: '28001', municipio: 'Madrid' }, true);
    const d2 = servicio.guardarDonante({ tipo: 'fisica', nif: nifDePrueba('fisica', 11), nombre: 'Luis', apellidos: 'Pérez', direccion: 'Calle B', codigoPostal: '28002', municipio: 'Madrid' }, true);
    
    // Ana: recurrente (donó en 2024, 2025 y 2026, sin bajar el importe)
    servicio.registrarDonacion({ donanteId: d1.id, importe: 50_00, formaPago: 'transferencia', fecha: '2024-03-15', irrevocable: true });
    servicio.registrarDonacion({ donanteId: d1.id, importe: 60_00, formaPago: 'transferencia', fecha: '2025-03-15', irrevocable: true });
    servicio.registrarDonacion({ donanteId: d1.id, importe: 70_00, formaPago: 'transferencia', fecha: '2026-03-15', irrevocable: true });
    
    // Luis: no recurrente (solo donó en 2026)
    servicio.registrarDonacion({ donanteId: d2.id, importe: 100_00, formaPago: 'tarjeta', fecha: '2026-06-20', irrevocable: true });
    
    const estadisticas = estadisticasEjercicio(servicio.estado.donaciones, servicio.estado.donantes, 2026);
    
    assert.equal(estadisticas.recurrentes, 1);
  });
  
  it('R15.6 — calcula totales por mes (12 posiciones)', () => {
    const servicio = crearServicio(crearAlmacen(memoria()));
    servicio.guardarEntidad(entidadCompleta, true);
    
    const d1 = servicio.guardarDonante({ tipo: 'fisica', nif: nifDePrueba('fisica', 10), nombre: 'Ana', apellidos: 'García', direccion: 'Calle A', codigoPostal: '28001', municipio: 'Madrid' }, true);
    
    servicio.registrarDonacion({ donanteId: d1.id, importe: 50_00, formaPago: 'transferencia', fecha: '2026-01-15', irrevocable: true });
    servicio.registrarDonacion({ donanteId: d1.id, importe: 30_00, formaPago: 'tarjeta', fecha: '2026-01-20', irrevocable: true });
    servicio.registrarDonacion({ donanteId: d1.id, importe: 100_00, formaPago: 'bizum', fecha: '2026-06-10', irrevocable: true });
    
    const estadisticas = estadisticasEjercicio(servicio.estado.donaciones, servicio.estado.donantes, 2026);
    
    assert.equal(estadisticas.totalesMes.length, 12);
    assert.equal(estadisticas.totalesMes[0], 80_00); // Enero
    assert.equal(estadisticas.totalesMes[5], 100_00); // Junio
    assert.equal(estadisticas.totalesMes[11], 0); // Diciembre
  });
  
  it('R15.7 — maneja ejercicio sin donaciones', () => {
    const servicio = crearServicio(crearAlmacen(memoria()));
    servicio.guardarEntidad(entidadCompleta, true);
    
    const estadisticas = estadisticasEjercicio(servicio.estado.donaciones, servicio.estado.donantes, 2026);
    
    assert.equal(estadisticas.total, 0);
    assert.equal(estadisticas.numeroDonantes, 0);
    assert.equal(estadisticas.media, 0);
    assert.equal(estadisticas.recurrentes, 0);
    assert.equal(estadisticas.totalesMes.length, 12);
    assert.ok(estadisticas.totalesMes.every((m) => m === 0));
  });
});
