// Arranque y navegación. Cada dirección (#/donantes, #/donantes/P0001…) tiene su vista.
import { crearAlmacen, memoria } from './datos/almacen.js';
import { crearServicio } from './datos/servicio.js';
import { iniciarAjustes, pararVoz } from './ui/ajustes.js';
import { avisar, confirmar } from './ui/componentes.js';
import { html } from './ui/html.js';
import * as certificados from './vistas/certificados.js';
import * as donaciones from './vistas/donaciones.js';
import * as donantes from './vistas/donantes.js';
import * as donar from './vistas/donar.js';
import * as entidad from './vistas/entidad.js';
import * as impacto from './vistas/impacto.js';
import * as inicio from './vistas/inicio.js';
import * as legales from './vistas/legales.js';
import * as modelo182 from './vistas/modelo182.js';
import * as simulador from './vistas/simulador.js';

const RUTAS = [
  [/^\/$/, inicio.portada],
  [/^\/entidad$/, entidad.ficha],
  [/^\/donar$/, donar.donar],
  [/^\/impacto$/, impacto.impacto],
  [/^\/donantes$/, donantes.lista],
  [/^\/donantes\/nuevo$/, donantes.formulario],
  [/^\/donantes\/(P\d+)\/editar$/, donantes.formulario],
  [/^\/donantes\/(P\d+)$/, donantes.ficha],
  [/^\/donaciones$/, donaciones.lista],
  [/^\/donaciones\/nueva(?:\/(P\d+))?$/, donaciones.formulario],
  [/^\/donaciones\/periodica$/, donaciones.formularioPlan],
  [/^\/certificados$/, certificados.lista],
  [/^\/certificados\/(C\d+)$/, certificados.ficha],
  [/^\/simulador$/, simulador.vista],
  [/^\/modelo-182$/, modelo182.vista],
  [/^\/aviso-legal$/, legales.avisoLegal],
  [/^\/privacidad$/, legales.privacidad],
  [/^\/accesibilidad$/, legales.accesibilidad],
];

function soporte() {
  try {
    localStorage.setItem('recibi.prueba', '1');
    localStorage.removeItem('recibi.prueba');
    return localStorage;
  } catch {
    avisar('Este navegador no permite guardar datos: se perderán al cerrar la página.');
    return memoria();
  }
}

const servicio = crearServicio(crearAlmacen(soporte()));
const principal = document.querySelector('#contenido');
const menu = document.querySelector('#menu');
const botonMenu = document.querySelector('#boton-menu');

const rutaActual = () => location.hash.replace(/^#/, '') || '/';
const ir = (ruta) => {
  if (rutaActual() === ruta) pintar({ foco: true });
  else location.hash = ruta;
};
const contexto = {
  servicio, ir, avisar, confirmar,
  /** Repinta la pantalla después de un cambio sin perder la posición. */
  refrescar: () => pintar({ foco: false }),
};

function cerrarMenu() {
  menu.classList.remove('menu--abierto');
  botonMenu.setAttribute('aria-expanded', 'false');
}

function pintar({ foco }) {
  pararVoz();
  cerrarMenu();
  const ruta = rutaActual();
  const encontrada = RUTAS.map(([patron, vista]) => [patron.exec(ruta), vista]).find(([r]) => r);
  const { titulo, contenido, montar } = encontrada
    ? encontrada[1](contexto, ...encontrada[0].slice(1))
    : { titulo: 'Página no encontrada', contenido: html`<h1>Página no encontrada</h1><p><a href="#/">Volver al inicio</a></p>` };

  document.title = `${titulo} | Recibí`;
  const raiz = document.createElement('div'); // nodo nuevo: descarta los eventos de la vista anterior
  raiz.innerHTML = contenido;
  principal.replaceChildren(raiz);
  montar?.(raiz);

  const seccion = `#/${ruta.split('/')[1]}`;
  menu.querySelectorAll('a').forEach((a) => {
    if (a.getAttribute('href') === seccion) a.setAttribute('aria-current', 'page');
    else a.removeAttribute('aria-current');
  });

  if (foco) {
    // Lleva el foco al título para que el lector de pantalla anuncie la nueva página.
    const h1 = raiz.querySelector('h1');
    h1.tabIndex = -1;
    h1.focus({ preventScroll: true });
    window.scrollTo(0, 0);
  }
}

iniciarAjustes();
botonMenu.addEventListener('click', () => {
  const abierto = menu.classList.toggle('menu--abierto');
  botonMenu.setAttribute('aria-expanded', String(abierto));
});
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && menu.classList.contains('menu--abierto')) { cerrarMenu(); botonMenu.focus(); }
});
document.querySelector('#saltar').addEventListener('click', (e) => { e.preventDefault(); principal.focus(); });
window.addEventListener('hashchange', () => pintar({ foco: true }));
pintar({ foco: false });
