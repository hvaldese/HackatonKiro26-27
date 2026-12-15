// R13: La ONG se da a conocer
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { validarLogo, validarCorreo, validarEntidad } from '../src/js/dominio/donantes.js';
import { crearServicio } from '../src/js/datos/servicio.js';
import { estadoVacio } from '../src/js/datos/almacen.js';

describe('R13.1, R13.2: Validar logo PNG/JPG ≤200KB', () => {
  it('acepta un logo PNG válido de menos de 200 KB', () => {
    // Data URL ficticia de un PNG pequeño (1x1 pixel transparente)
    const logoPNG = {
      data: 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==',
      alt: 'Logo de prueba'
    };
    const errores = validarLogo(logoPNG);
    assert.deepEqual(errores, {});
  });

  it('acepta un logo JPEG válido', () => {
    const logoJPEG = {
      data: 'data:image/jpeg;base64,/9j/4AAQSkZJRgABAQEAYABgAAD/2wBDAAgGBgcGBQgHBwcJCQgKDBQNDAsLDBkSEw8UHRofHh0aHBwgJC4nICIsIxwcKDcpLDAxNDQ0Hyc5PTgyPC4zNDL/2wBDAQkJCQwLDBgNDRgyIRwhMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjL/wAARCAABAAEDASIAAhEBAxEB/8QAFQABAQAAAAAAAAAAAAAAAAAAAAv/xAAUEAEAAAAAAAAAAAAAAAAAAAAA/8QAFQEBAQAAAAAAAAAAAAAAAAAAAAX/xAAUEQEAAAAAAAAAAAAAAAAAAAAA/9oADAMBAAIRAxEAPwCwAA//2Q==',
      alt: 'Logo JPEG'
    };
    const errores = validarLogo(logoJPEG);
    assert.deepEqual(errores, {});
  });

  it('rechaza un logo que supera 200 KB', () => {
    // Generar una Data URL grande (aproximadamente 300 KB en base64)
    const base64Grande = 'A'.repeat(400000); // Más de 200 KB cuando se decodifica
    const logoGrande = {
      data: `data:image/png;base64,${base64Grande}`,
      alt: 'Logo grande'
    };
    const errores = validarLogo(logoGrande);
    assert.ok(errores.logoData);
    assert.match(errores.logoData, /supera 200 KB/);
  });

  it('rechaza un formato no válido (GIF)', () => {
    const logoGIF = {
      data: 'data:image/gif;base64,R0lGODlhAQABAAAAACw=',
      alt: 'Logo GIF'
    };
    const errores = validarLogo(logoGIF);
    assert.ok(errores.logoData);
    assert.match(errores.logoData, /PNG o JPG/);
  });
});

describe('R13.3: Validar texto alternativo obligatorio', () => {
  it('rechaza un logo sin texto alternativo', () => {
    const logoSinAlt = {
      data: 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==',
      alt: ''
    };
    const errores = validarLogo(logoSinAlt);
    assert.ok(errores.logoAlt);
    assert.match(errores.logoAlt, /texto alternativo/);
  });

  it('acepta un logo con texto alternativo', () => {
    const logoConAlt = {
      data: 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==',
      alt: 'Logotipo de la ONG Ayuda Solidaria'
    };
    const errores = validarLogo(logoConAlt);
    assert.deepEqual(errores, {});
  });
});

describe('R13.5, R13.6: Validar correo electrónico', () => {
  it('acepta un correo válido', () => {
    const errores = validarCorreo('contacto@ong.org');
    assert.deepEqual(errores, {});
  });

  it('rechaza un correo sin @', () => {
    const errores = validarCorreo('contactoong.org');
    assert.ok(errores.contacto);
    assert.match(errores.contacto, /correo electrónico válido/);
  });

  it('rechaza un correo sin dominio', () => {
    const errores = validarCorreo('contacto@');
    assert.ok(errores.contacto);
  });

  it('acepta un correo vacío (campo opcional)', () => {
    const errores = validarCorreo('');
    assert.deepEqual(errores, {});
  });
});

describe('R13.4, R13.7: Campos opcionales y compatibilidad', () => {
  it('valida una entidad sin logo, misión ni contacto (compatibilidad)', () => {
    const entidad = {
      denominacion: 'ONG sin logo',
      nif: 'G00000000',
      direccion: 'Calle Mayor 1',
      codigoPostal: '28001',
      municipio: 'Madrid',
      finalidad: 'Ayuda social',
      representante: 'Juan Pérez',
      cargo: 'Presidente'
    };
    const errores = validarEntidad(entidad);
    assert.deepEqual(errores, {});
  });

  it('valida una entidad completa con logo, misión y contacto', () => {
    const entidad = {
      denominacion: 'ONG con todo',
      nif: 'G00000000',
      direccion: 'Calle Mayor 1',
      codigoPostal: '28001',
      municipio: 'Madrid',
      finalidad: 'Ayuda social',
      representante: 'Juan Pérez',
      cargo: 'Presidente',
      logo: {
        data: 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==',
        alt: 'Logo de la ONG'
      },
      mision: 'Ayudar a las personas más vulnerables',
      contacto: 'info@ong.org'
    };
    const errores = validarEntidad(entidad);
    assert.deepEqual(errores, {});
  });
});

describe('R13: Servicio - Conservación y eliminación del logo', () => {
  const almacen = {
    leer: () => estadoVacio(),
    guardar: () => {},
    borrar: () => {}
  };

  it('conserva el logo al guardar sin proporcionar uno nuevo', () => {
    const servicio = crearServicio(almacen, { hoy: () => '2024-01-15' });
    
    // Guardar entidad con logo
    servicio.guardarEntidad({
      denominacion: 'ONG Test',
      nif: 'G00000000',
      direccion: 'Calle Mayor 1',
      codigoPostal: '28001',
      municipio: 'Madrid',
      finalidad: 'Ayuda social',
      representante: 'Juan Pérez',
      cargo: 'Presidente',
      logo: {
        data: 'data:image/png;base64,ABC',
        alt: 'Logo inicial'
      }
    }, true);
    
    assert.ok(servicio.estado.entidad.logo);
    assert.equal(servicio.estado.entidad.logo.alt, 'Logo inicial');
    
    // Guardar de nuevo sin proporcionar logo
    servicio.guardarEntidad({
      denominacion: 'ONG Test Actualizada',
      nif: 'G00000000',
      direccion: 'Calle Mayor 1',
      codigoPostal: '28001',
      municipio: 'Madrid',
      finalidad: 'Ayuda social mejorada',
      representante: 'Juan Pérez',
      cargo: 'Presidente'
      // No se proporciona logo
    }, true);
    
    // El logo debe conservarse
    assert.ok(servicio.estado.entidad.logo);
    assert.equal(servicio.estado.entidad.logo.alt, 'Logo inicial');
  });

  it('elimina el logo cuando se pasa logo: null', () => {
    const servicio = crearServicio(almacen, { hoy: () => '2024-01-15' });
    
    // Guardar entidad con logo
    servicio.guardarEntidad({
      denominacion: 'ONG Test',
      nif: 'G00000000',
      direccion: 'Calle Mayor 1',
      codigoPostal: '28001',
      municipio: 'Madrid',
      finalidad: 'Ayuda social',
      representante: 'Juan Pérez',
      cargo: 'Presidente',
      logo: {
        data: 'data:image/png;base64,ABC',
        alt: 'Logo a eliminar'
      }
    }, true);
    
    assert.ok(servicio.estado.entidad.logo);
    
    // Eliminar el logo explícitamente
    servicio.guardarEntidad({
      denominacion: 'ONG Test',
      nif: 'G00000000',
      direccion: 'Calle Mayor 1',
      codigoPostal: '28001',
      municipio: 'Madrid',
      finalidad: 'Ayuda social',
      representante: 'Juan Pérez',
      cargo: 'Presidente',
      logo: null
    }, true);
    
    // El logo debe haberse eliminado
    assert.ok(!servicio.estado.entidad.logo);
  });
});


