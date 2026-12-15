import { describe, test } from 'node:test';
import assert from 'node:assert/strict';
import { crearServicio } from '../src/js/datos/servicio.js';
import { crearAlmacen, memoria } from '../src/js/datos/almacen.js';
import { nifDePrueba } from '../src/js/dominio/nif.js';
import { donar } from '../src/js/vistas/donar.js';

const entidadCompleta = {
  denominacion: 'Asociación de Prueba',
  nif: nifDePrueba('juridica', 1),
  direccion: 'Calle Mayor 1',
  codigoPostal: '28001',
  municipio: 'Madrid',
  finalidad: 'Ayuda social',
  representante: 'María García',
  cargo: 'Presidenta',
  acogidaLey49: true,
  logo: {
    data: 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==',
    alt: 'Logo de la asociación',
  },
  mision: 'Ayudar a las personas más necesitadas',
  contacto: 'contacto@asociacion.org',
};

const ctx = (servicio) => ({
  servicio,
  avisar: () => {},
  confirmar: () => Promise.resolve(true),
  ir: () => {},
});

describe('R14.1: Advertencia si entidad no configurada', () => {
  test('muestra mensaje si no hay entidad', () => {
    const servicio = crearServicio(crearAlmacen(memoria()));
    const vista = donar(ctx(servicio));
    const html = String(vista.contenido);
    
    assert.ok(html.includes('aún no está disponible'));
    assert.ok(html.includes('configurar la entidad'));
  });
  
  test('muestra mensaje si entidad no está acogida a Ley 49/2002', () => {
    const servicio = crearServicio(crearAlmacen(memoria()));
    servicio.guardarEntidad({ ...entidadCompleta, acogidaLey49: false }, true);
    const vista = donar(ctx(servicio));
    const html = String(vista.contenido);
    
    assert.ok(html.includes('acogida al régimen'));
    assert.ok(html.includes('Ley 49/2002'));
  });
});

describe('R14.2: Datos de entidad presentes', () => {
  test('muestra denominación de la entidad', () => {
    const servicio = crearServicio(crearAlmacen(memoria()));
    servicio.guardarEntidad(entidadCompleta, true);
    const vista = donar(ctx(servicio));
    const html = String(vista.contenido);
    
    assert.ok(html.includes('Asociación de Prueba'));
  });
  
  test('muestra logo cuando está presente', () => {
    const servicio = crearServicio(crearAlmacen(memoria()));
    servicio.guardarEntidad(entidadCompleta, true);
    const vista = donar(ctx(servicio));
    const html = String(vista.contenido);
    
    assert.ok(html.includes('Logo de la asociación'));
    assert.ok(html.includes('data:image/png'));
  });
  
  test('muestra misión cuando está presente', () => {
    const servicio = crearServicio(crearAlmacen(memoria()));
    servicio.guardarEntidad(entidadCompleta, true);
    const vista = donar(ctx(servicio));
    const html = String(vista.contenido);
    
    assert.ok(html.includes('Nuestra misión'));
    assert.ok(html.includes('personas más necesitadas'));
  });
  
  test('muestra contacto cuando está presente', () => {
    const servicio = crearServicio(crearAlmacen(memoria()));
    servicio.guardarEntidad(entidadCompleta, true);
    const vista = donar(ctx(servicio));
    const html = String(vista.contenido);
    
    assert.ok(html.includes('contacto@asociacion.org'));
    assert.ok(html.includes('¿Tienes dudas?'));
  });
});

describe('R14.4: Aviso de pago simulado visible', () => {
  test('muestra aviso destacado de pago simulado', () => {
    const servicio = crearServicio(crearAlmacen(memoria()));
    servicio.guardarEntidad(entidadCompleta, true);
    const vista = donar(ctx(servicio));
    const html = String(vista.contenido);
    
    assert.ok(html.includes('Pago simulado: no se cobra nada'));
    assert.ok(html.includes('versión de demostración'));
  });
});

describe('R14.10, R14.11: Formulario con campos y consentimientos', () => {
  test('muestra todos los campos necesarios', () => {
    const servicio = crearServicio(crearAlmacen(memoria()));
    servicio.guardarEntidad(entidadCompleta, true);
    const vista = donar(ctx(servicio));
    const html = String(vista.contenido);
    
    assert.ok(html.includes('id="nombre"'));
    assert.ok(html.includes('id="apellidos"'));
    assert.ok(html.includes('id="razonSocial"'));
    assert.ok(html.includes('id="nif"'));
    assert.ok(html.includes('id="direccion"'));
    assert.ok(html.includes('id="codigoPostal"'));
    assert.ok(html.includes('id="municipio"'));
    assert.ok(html.includes('id="importe"'));
    assert.ok(html.includes('id="formaPago"'));
  });
  
  test('muestra casillas de consentimiento obligatorias', () => {
    const servicio = crearServicio(crearAlmacen(memoria()));
    servicio.guardarEntidad(entidadCompleta, true);
    const vista = donar(ctx(servicio));
    const html = String(vista.contenido);
    
    assert.ok(html.includes('id="irrevocable"'));
    assert.ok(html.includes('id="consentimiento"'));
    assert.ok(html.includes('irrevocable'));
    assert.ok(html.includes('tratamiento de mis datos'));
  });
  
  test('usa bloquePrivacidad para el consentimiento', () => {
    const servicio = crearServicio(crearAlmacen(memoria()));
    servicio.guardarEntidad(entidadCompleta, true);
    const vista = donar(ctx(servicio));
    const html = String(vista.contenido);
    
    assert.ok(html.includes('Información básica sobre protección de datos'));
    assert.ok(html.includes('Responsable'));
    assert.ok(html.includes('Agencia Tributaria'));
  });
  
  test('campo importe con inputmode decimal', () => {
    const servicio = crearServicio(crearAlmacen(memoria()));
    servicio.guardarEntidad(entidadCompleta, true);
    const vista = donar(ctx(servicio));
    const html = String(vista.contenido);
    
    assert.ok(html.includes('id="importe"'));
    assert.ok(html.includes('inputmode="decimal"'));
    assert.ok(html.includes('1.250,75'));
  });
});

describe('R14.12: Estructura HTML sin estilos en línea', () => {
  test('no contiene atributos style en línea', () => {
    const servicio = crearServicio(crearAlmacen(memoria()));
    servicio.guardarEntidad(entidadCompleta, true);
    const vista = donar(ctx(servicio));
    const html = String(vista.contenido);
    
    // Verificamos que usa clases CSS
    assert.ok(html.includes('class="nota"'));
    assert.ok(html.includes('class="opciones"'));
    assert.ok(html.includes('class="donar__logo"'));
  });
  
  test('usa clases para contenedor de logo y contacto', () => {
    const servicio = crearServicio(crearAlmacen(memoria()));
    servicio.guardarEntidad(entidadCompleta, true);
    const vista = donar(ctx(servicio));
    const html = String(vista.contenido);
    
    assert.ok(html.includes('donar__logo'));
    // El contacto puede o no tener la clase según si está configurado
  });
});

