// Textos legales orientativos. Una entidad real debe revisarlos con una persona experta.
import { VERSION_PRIVACIDAD } from '../datos/servicio.js';
import { html } from '../ui/html.js';

const orientativo = html`<p class="nota">Texto orientativo redactado con ayuda de inteligencia artificial para un prototipo. Antes de usarlo con datos reales debe revisarlo una persona experta.</p>`;

const titular = ({ servicio }) => {
  const e = servicio.estado.entidad;
  return e ? `${e.denominacion}, con NIF ${e.nif} y domicilio en ${e.direccion}, ${e.codigoPostal} ${e.municipio}` : 'La entidad que figura en la ficha de la aplicación';
};

export const avisoLegal = (ctx) => ({
  titulo: 'Aviso legal',
  contenido: html`<div class="texto">
    <h1>Aviso legal</h1>${orientativo}
    <h2>Titular</h2><p>${titular(ctx)}.</p>
    <h2>Qué es esta aplicación</h2>
    <p>Recibí es un prototipo educativo creado para el Hackathon Kiro de AWS y Campus Digital FP. Sirve para registrar donaciones en dinero y preparar certificados según la Ley 49/2002.</p>
    <h2>Alcance de los certificados</h2>
    <p>Un certificado solo tiene efectos fiscales si la entidad está realmente acogida al régimen de la Ley 49/2002, los datos son ciertos y lo firma quien la representa. Los certificados de la demostración son ficticios y no tienen validez.</p>
    <h2>Cálculos fiscales</h2>
    <p>El simulador y el borrador del modelo 182 son orientativos y no sustituyen al asesoramiento profesional ni a la información de la Agencia Tributaria.</p>
    <h2>Cookies</h2><p>La aplicación no usa cookies, analítica ni servicios de otras empresas.</p>
    <h2>Software de terceros</h2><p>Usa la librería jsPDF (licencia MIT) y la tipografía Atkinson Hyperlegible Next (licencia SIL OFL).</p>
  </div>`,
});

export const privacidad = (ctx) => ({
  titulo: 'Política de privacidad',
  contenido: html`<div class="texto">
    <h1>Política de privacidad</h1>${orientativo}
    <p>Versión ${VERSION_PRIVACIDAD}, de 15 de diciembre de 2026.</p>
    <h2>Responsable</h2><p>${titular(ctx)}.</p>
    <h2>Qué datos se usan</h2>
    <p>De cada donante: nombre y apellidos o razón social, NIF, domicilio fiscal y sus donaciones. No se piden correo, teléfono ni cuenta bancaria porque el certificado no los necesita. De la entidad: sus datos y el nombre y cargo de quien firma.</p>
    <h2>Para qué y con qué base legal</h2>
    <ul>
      <li>Gestionar la donación: relación entre la persona y la entidad (artículo 6.1.b del RGPD).</li>
      <li>Emitir certificados e informar a la Agencia Tributaria: obligación legal (artículo 6.1.c del RGPD y Ley 49/2002).</li>
    </ul>
    <p>La casilla de los formularios deja constancia de que la persona ha recibido esta información y la acepta.</p>
    <h2>Dónde se guardan</h2>
    <p>Solo en el navegador de este equipo, sin cifrar y sin contraseña. No se envían a ningún servidor. Por eso este prototipo no debe usarse con datos reales ni en equipos compartidos.</p>
    <h2>Cuánto tiempo</h2>
    <p>Mientras dure la relación y, después, bloqueados durante los plazos que exijan las normas fiscales y contables.</p>
    <h2>A quién se comunican</h2><p>A la Agencia Tributaria, cuando la ley obliga. A nadie más.</p>
    <h2>Derechos</h2>
    <p>Cada persona puede pedir a la entidad el acceso, la rectificación, la supresión, la limitación, la oposición y la portabilidad de sus datos. En la ficha de cada donante se pueden exportar, corregir y borrar o bloquear. También puede reclamar ante la Agencia Española de Protección de Datos.</p>
  </div>`,
});

export const accesibilidad = () => ({
  titulo: 'Accesibilidad',
  contenido: html`<div class="texto">
    <h1>Accesibilidad</h1>
    <p>Recibí se ha diseñado con las pautas WCAG 2.1, nivel AA, como objetivo.</p>
    <h2>Qué puedes hacer</h2>
    <ul>
      <li>Usar toda la aplicación con el teclado. La primera pulsación del tabulador ofrece saltar al contenido.</li>
      <li>Ampliar el texto hasta el 200 % sin perder información.</li>
      <li>Activar en «Opciones de lectura» el alto contraste, la lectura fácil, la lectura en voz alta o quitar el movimiento.</li>
    </ul>
    <h2>Lo que falta</h2>
    <ul>
      <li>El PDF descargado no lleva etiquetas de estructura. Con lector de pantalla es mejor la versión en página.</li>
      <li>Los textos de lectura fácil no se han validado con personas con dificultades de comprensión.</li>
    </ul>
  </div>`,
});
