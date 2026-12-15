// Plantillas seguras: todo lo que se interpola se escapa, salvo otra plantilla html``.
class Seguro {
  constructor(texto) { this.texto = texto; }
  toString() { return this.texto; }
}

const ENTIDADES = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
const escapar = (v) => String(v).replace(/[&<>"']/g, (c) => ENTIDADES[c]);

function pintar(valor) {
  if (valor === null || valor === undefined || valor === false || valor === true) return '';
  if (Array.isArray(valor)) return valor.map(pintar).join('');
  return valor instanceof Seguro ? valor.texto : escapar(valor);
}

export const html = (partes, ...valores) =>
  new Seguro(partes.reduce((texto, parte, i) => texto + pintar(valores[i - 1]) + parte));
