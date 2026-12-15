// Exporta el certificado a PDF con jsPDF. La librería se carga solo cuando hace falta.
import { menciones } from '../dominio/certificados.js';
import { FORMAS_PAGO, formaPagoEnFrase } from '../dominio/donaciones.js';
import { euros, fechaCorta, fechaLarga } from '../dominio/formato.js';

let carga;
function cargarJsPDF() {
  carga ??= new Promise((resolver, rechazar) => {
    const script = document.createElement('script');
    script.src = new URL('../../vendor/jspdf.umd.min.js', import.meta.url).href;
    script.onload = () => resolver(window.jspdf.jsPDF);
    script.onerror = () => { carga = undefined; rechazar(new Error('No se ha podido cargar el generador de PDF.')); };
    document.head.append(script);
  });
  return carga;
}

const MARGEN = 25;
const ANCHO = 210 - MARGEN * 2;
const FONDO = 297 - MARGEN;
const texto = (t) => t.replace(/[  ]/g, ' ');

export async function crearPdf(c) {
  const JsPDF = await cargarJsPDF();
  const doc = new JsPDF({ unit: 'mm', format: 'a4' });
  doc.setLanguage('es-ES');
  doc.setProperties({
    title: `Certificado de donación ${c.numero}`, author: c.entidad.denominacion, creator: 'Recibí',
  });
  doc.viewerPreferences({ DisplayDocTitle: true });

  let y = MARGEN;
  const hueco = (alto) => { if (y + alto > FONDO) { doc.addPage(); y = MARGEN; } };
  const parrafo = (contenido, { tam = 11, negrita = false, despues = 4, centrado = false } = {}) => {
    doc.setFont('helvetica', negrita ? 'bold' : 'normal').setFontSize(tam);
    const alto = tam * 0.5;
    doc.splitTextToSize(texto(contenido), ANCHO).forEach((linea) => {
      hueco(alto);
      doc.text(linea, centrado ? 105 : MARGEN, y, centrado ? { align: 'center' } : {});
      y += alto;
    });
    y += despues;
  };

  if (c.estado === 'anulado') parrafo(`CERTIFICADO ANULADO. ${c.motivo}. No tiene validez.`, { negrita: true, despues: 6 });
  parrafo(c.tipo === 'anual' ? `Certificado anual de donaciones ${c.ejercicio}` : 'Certificado de donación', { tam: 20, negrita: true, despues: 1 });
  parrafo(`Número ${c.numero}`, { despues: 8 });
  parrafo(`${c.entidad.representante}, ${c.entidad.cargo.toLowerCase()} de ${c.entidad.denominacion}, con NIF ${c.entidad.nif} y domicilio en ${c.entidad.domicilio},`);
  parrafo('certifica que ha recibido de', { negrita: true });
  parrafo(`${c.donante.nombre}, con NIF ${c.donante.nif} y domicilio fiscal en ${c.donante.domicilio},`);

  if (c.tipo === 'individual') {
    const [d] = c.donaciones;
    parrafo(`un donativo en dinero de ${euros(c.total)}, entregado el ${fechaLarga(d.fecha)} mediante ${formaPagoEnFrase(d.formaPago)}.`);
  } else {
    parrafo(`donativos en dinero por un total de ${euros(c.total)} durante el ejercicio ${c.ejercicio}:`);
    const fila = (celdas, negrita) => {
      hueco(7);
      doc.setFont('helvetica', negrita ? 'bold' : 'normal').setFontSize(10);
      doc.text(celdas[0], MARGEN, y);
      doc.text(celdas[1], MARGEN + 35, y);
      doc.text(texto(celdas[2]), MARGEN + ANCHO, y, { align: 'right' });
      doc.setDrawColor(150).line(MARGEN, y + 2, MARGEN + ANCHO, y + 2);
      y += 7;
    };
    fila(['Fecha', 'Forma de pago', 'Importe'], true);
    c.donaciones.forEach((d) => fila([fechaCorta(d.fecha), FORMAS_PAGO[d.formaPago], euros(d.importe)]));
    y += 4;
  }

  menciones(c).forEach((m) => parrafo(m));
  hueco(70); // la firma nunca queda sola en una página
  parrafo(`Y para que conste a efectos de la deducción por donativos, se expide en ${c.entidad.municipio}, el ${fechaLarga(c.fechaEmision)}.`);
  y += 4;
  parrafo('Firma y sello', { despues: 22 });
  parrafo(c.entidad.representante, { negrita: true, despues: 0 });
  parrafo(c.entidad.cargo);

  const paginas = doc.getNumberOfPages();
  if (paginas > 1) {
    doc.setFont('helvetica', 'normal').setFontSize(9);
    for (let i = 1; i <= paginas; i += 1) {
      doc.setPage(i);
      doc.text(`Certificado ${c.numero}, página ${i} de ${paginas}`, 105, 285, { align: 'center' });
    }
  }
  return doc;
}

export async function descargarPdf(certificado) {
  const doc = await crearPdf(certificado);
  doc.save(`certificado-${certificado.numero.replace('/', '-')}.pdf`);
}
