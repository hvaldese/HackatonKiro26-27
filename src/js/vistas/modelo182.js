import { validarEntidad, nombreCompleto, provinciaDe } from '../dominio/donantes.js';
import { ejercicioDe, euros, plural } from '../dominio/formato.js';
import { NORMATIVA } from '../dominio/deduccion.js';
import { aLatin1, filasDeclarables, generarCsv182, generarFichero182 } from '../dominio/modelo182.js';
import { ocultarNif } from '../dominio/nif.js';
import { descargar, intro, tabla, vacio } from '../ui/componentes.js';
import { desplegable } from '../ui/formularios.js';
import { html } from '../ui/html.js';

let elegido = null;

export function vista({ servicio, avisar, refrescar }) {
  const { entidad, donantes, donaciones } = servicio.estado;
  const anios = [...new Set(donaciones.map((d) => ejercicioDe(d.fecha)))].filter((a) => a >= NORMATIVA.desde).sort((a, b) => b - a);
  const anio = anios.includes(elegido) ? elegido : anios[0];
  const filas = anio ? filasDeclarables(anio, donantes, donaciones) : [];
  const total = filas.reduce((suma, f) => suma + f.total, 0);
  const lista = entidad && !Object.keys(validarEntidad(entidad)).length && entidad.acogidaLey49;
  const fuera = donaciones.filter((d) => ejercicioDe(d.fecha) === anio && !d.irrevocable).length;

  return {
    titulo: 'Modelo 182',
    contenido: html`
      <h1>Datos para el modelo 182</h1>
      ${intro(
    'La entidad declara en enero los donativos del año anterior. Aquí tienes un borrador del fichero con un registro por donante.',
    ['Hacienda necesita saber quién ha dado dinero.', 'Esta página prepara esa lista.', 'Una persona experta tiene que revisarla antes de enviarla.'],
  )}
      ${filas.length ? html`
        ${desplegable({ id: 'ejercicio', etiqueta: 'Ejercicio', valor: anio, vacio: null, opciones: anios.map((a) => [a, a]) })}
        ${fuera > 0 && html`<p class="nota">${fuera === 1 ? 'Queda fuera 1 donación sin confirmar' : `Quedan fuera ${fuera} donaciones sin confirmar`} como irrevocable.</p>`}
        ${!lista && html`<p class="nota">Completa la <a href="#/entidad">ficha de la entidad</a> y el régimen de la Ley 49/2002 para descargar los ficheros.</p>`}
        <div class="acciones">
          <button type="button" class="boton boton--principal" data-fichero ${!lista && html`disabled`}>Descargar el borrador del fichero</button>
          <button type="button" class="boton" data-csv ${!lista && html`disabled`}>Descargar tabla para Excel</button>
        </div>
        ${tabla({
    titulo: `${plural(filas.length, 'donante', 'donantes')}, ${euros(total)} en total`,
    columnas: [{ texto: 'Donante' }, { texto: 'NIF' }, { texto: 'Provincia' }, { texto: 'Importe', numero: true }, { texto: 'Deducción', numero: true }, { texto: 'Recurrente' }],
    filas: filas.map((f) => [nombreCompleto(f.donante), ocultarNif(f.donante.nif), provinciaDe(f.donante.codigoPostal), euros(f.total), `${f.porcentaje} %`, f.recurrente ? 'Sí' : 'No']),
  })}
        <p class="campo__ayuda">En personas físicas, el porcentaje es el de la parte que pasa de ${euros(NORMATIVA.tramoInicial)}, como pide el diseño de registro. Es un borrador: antes de presentarlo, valídalo en la sede de la Agencia Tributaria.</p>`
    : vacio('No hay donaciones que declarar.', html`<a class="boton" href="#/donaciones/nueva">Registrar donación</a>`)}`,
    montar(raiz) {
      const selector = raiz.querySelector('#ejercicio');
      selector?.addEventListener('change', () => {
        elegido = Number(selector.value);
        refrescar();
        document.querySelector('#ejercicio').focus();
      });
      raiz.querySelector('[data-fichero]')?.addEventListener('click', () => {
        descargar(`modelo182-${anio}-borrador.txt`, aLatin1(generarFichero182(anio, entidad, filas)), 'text/plain');
        avisar('Borrador del modelo 182 descargado.');
      });
      raiz.querySelector('[data-csv]')?.addEventListener('click', () => {
        descargar(`modelo182-${anio}.csv`, generarCsv182(anio, filas), 'text/csv;charset=utf-8');
        avisar('Tabla descargada.');
      });
    },
  };
}
