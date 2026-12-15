// Persistencia. Guarda todo en el navegador (localStorage): no hay servidor.
export const CLAVE = 'recibi.datos.v1';

export const estadoVacio = () => ({
  version: 1, entidad: null, donantes: [], donaciones: [], planes: [], certificados: [],
});

export function esEstadoValido(datos) {
  return Boolean(datos) && datos.version === 1
    && ['donantes', 'donaciones', 'planes', 'certificados'].every((k) => Array.isArray(datos[k]));
}

/** Almacén en memoria, para las pruebas y como recurso si localStorage está bloqueado. */
export function memoria() {
  const mapa = new Map();
  return {
    getItem: (k) => mapa.get(k) ?? null,
    setItem: (k, v) => mapa.set(k, v),
    removeItem: (k) => mapa.delete(k),
  };
}

export function crearAlmacen(soporte) {
  return {
    leer() {
      try {
        const datos = JSON.parse(soporte.getItem(CLAVE));
        return esEstadoValido(datos) ? datos : estadoVacio();
      } catch {
        return estadoVacio();
      }
    },
    guardar(estado) { soporte.setItem(CLAVE, JSON.stringify(estado)); },
    borrar() { soporte.removeItem(CLAVE); },
  };
}
