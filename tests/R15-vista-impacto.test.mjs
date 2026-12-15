// R15: Vista de impacto con estadísticas
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { crearAlmacen, memoria } from '../src/js/datos/almacen.js';
import { crearServicio } from '../src/js/datos/servicio.js';
import { impacto } from '../src/js/vistas/impacto.js';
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

describe('R15.1, R15.3, R15.8-R15.10 — Vista de impacto', () => {
  it('R15.1 — muestra todas las estadísticas del ejercicio', () => {
    const servicio = crearServicio(crearAlmacen(memoria()));
    servicio.guardarEntidad(entidadCompleta, true);
    
    const d1 = servicio.guardarDonante({ tipo: 'fisica', nif: nifDePrueba('fisica', 10), nombre: 'Ana', apellidos: 'García', direccion: 'Calle A', codigoPostal: '28001', municipio: 'Madrid' }, true);
    servicio.registrarDonacion({ donanteId: d1.id, importe: 50_00, formaPago: 'transferencia', fecha: '2026-03-15', irrevocable: true });
    
    const ctx = { servicio, avisar: () => {}, ir: () => {}, confirmar: async () => true, refrescar: () => {} };
    const vista = impacto(ctx);
    const contenido = String(vista.contenido);
    
    assert.ok(contenido.includes('Impacto'));
    assert.ok(contenido.includes('Total recaudado'));
    assert.ok(contenido.includes('Número de donantes'));
    assert.ok(contenido.includes('Media por donante'));
    assert.ok(contenido.includes('Donantes recurrentes'));
  });
  
  it('R15.3 — muestra comparación con año anterior', () => {
    const servicio = crearServicio(crearAlmacen(memoria()));
    servicio.guardarEntidad(entidadCompleta, true);
    
    const d1 = servicio.guardarDonante({ tipo: 'fisica', nif: nifDePrueba('fisica', 10), nombre: 'Ana', apellidos: 'García', direccion: 'Calle A', codigoPostal: '28001', municipio: 'Madrid' }, true);
    
    servicio.registrarDonacion({ donanteId: d1.id, importe: 100_00, formaPago: 'transferencia', fecha: '2025-03-15', irrevocable: true });
    servicio.registrarDonacion({ donanteId: d1.id, importe: 150_00, formaPago: 'transferencia', fecha: '2026-03-15', irrevocable: true });
    
    const ctx = { servicio, avisar: () => {}, ir: () => {}, confirmar: async () => true, refrescar: () => {} };
    const vista = impacto(ctx);
    const contenido = String(vista.contenido);
    
    assert.ok(contenido.includes('Diferencia con 2025'));
    assert.ok(contenido.includes('50') || contenido.includes('50,00')); // Diferencia en euros
    assert.ok(contenido.includes('50%')); // Incremento del 50%
  });
  
  it('R15.8 — muestra evolución mensual con gráfico de barras', () => {
    const servicio = crearServicio(crearAlmacen(memoria()));
    servicio.guardarEntidad(entidadCompleta, true);
    
    const d1 = servicio.guardarDonante({ tipo: 'fisica', nif: nifDePrueba('fisica', 10), nombre: 'Ana', apellidos: 'García', direccion: 'Calle A', codigoPostal: '28001', municipio: 'Madrid' }, true);
    servicio.registrarDonacion({ donanteId: d1.id, importe: 50_00, formaPago: 'transferencia', fecha: '2026-01-15', irrevocable: true });
    servicio.registrarDonacion({ donanteId: d1.id, importe: 100_00, formaPago: 'tarjeta', fecha: '2026-06-20', irrevocable: true });
    
    const ctx = { servicio, avisar: () => {}, ir: () => {}, confirmar: async () => true, refrescar: () => {} };
    const vista = impacto(ctx);
    const contenido = String(vista.contenido);
    
    assert.ok(contenido.includes('Evolución mensual'));
    assert.ok(contenido.includes('Enero'));
    assert.ok(contenido.includes('Junio'));
    assert.ok(contenido.includes('Diciembre'));
  });
  
  it('R15.9 — las cifras están en texto además del gráfico', () => {
    const servicio = crearServicio(crearAlmacen(memoria()));
    servicio.guardarEntidad(entidadCompleta, true);
    
    const d1 = servicio.guardarDonante({ tipo: 'fisica', nif: nifDePrueba('fisica', 10), nombre: 'Ana', apellidos: 'García', direccion: 'Calle A', codigoPostal: '28001', municipio: 'Madrid' }, true);
    servicio.registrarDonacion({ donanteId: d1.id, importe: 50_00, formaPago: 'transferencia', fecha: '2026-01-15', irrevocable: true });
    
    const ctx = { servicio, avisar: () => {}, ir: () => {}, confirmar: async () => true, refrescar: () => {} };
    const vista = impacto(ctx);
    const contenido = String(vista.contenido);
    
    // El componente barras() incluye las cifras en texto
    assert.ok(contenido.includes('50') || contenido.includes('50,00'));
    assert.ok(contenido.includes('barras__cifra'));
  });
  
  it('R15.10 — muestra mensaje cuando no hay donaciones', () => {
    const servicio = crearServicio(crearAlmacen(memoria()));
    servicio.guardarEntidad(entidadCompleta, true);
    
    const ctx = { servicio, avisar: () => {}, ir: () => {}, confirmar: async () => true, refrescar: () => {} };
    const vista = impacto(ctx);
    const contenido = String(vista.contenido);
    
    assert.ok(contenido.includes('Aún no hay donaciones en 2026'));
  });
});
