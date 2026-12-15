// Opciones de lectura: contraste, lectura fácil, movimiento y voz del navegador.
const CLAVE = 'recibi.ajustes';

const leer = () => {
  try { return JSON.parse(localStorage.getItem(CLAVE)) ?? {}; } catch { return {}; }
};
const guardar = (ajustes) => {
  try { localStorage.setItem(CLAVE, JSON.stringify(ajustes)); } catch { /* sin permiso: no se recuerda */ }
};

export function pararVoz() {
  if (!('speechSynthesis' in window)) return;
  speechSynthesis.cancel();
  const boton = document.querySelector('#boton-voz');
  boton.setAttribute('aria-pressed', 'false');
  boton.textContent = 'Leer en voz alta';
}

function leerEnVozAlta() {
  const boton = document.querySelector('#boton-voz');
  if (boton.getAttribute('aria-pressed') === 'true') { pararVoz(); return; }

  // Por bloques cortos: algunas voces se cortan con textos largos.
  const bloques = [...document.querySelectorAll('#contenido :is(h1, h2, h3, p, li, dt, dd, caption, td, th, label, figcaption)')]
    .filter((e) => e.offsetParent && !e.querySelector('p, li, dt, dd, label'))
    .map((e) => e.innerText.trim()).filter(Boolean);
  if (!bloques.length) return;
  const voz = speechSynthesis.getVoices().find((v) => v.lang.startsWith('es'));
  bloques.forEach((texto, i) => {
    const frase = new SpeechSynthesisUtterance(texto);
    frase.lang = 'es-ES';
    if (voz) frase.voice = voz;
    if (i === bloques.length - 1) frase.onend = pararVoz;
    speechSynthesis.speak(frase);
  });
  boton.setAttribute('aria-pressed', 'true');
  boton.textContent = 'Parar la lectura';
}

export function iniciarAjustes() {
  const ajustes = leer();
  const aplicar = () => document.querySelectorAll('[data-ajuste]').forEach((boton) => {
    const activo = Boolean(ajustes[boton.dataset.ajuste]);
    boton.setAttribute('aria-pressed', String(activo));
    document.documentElement.classList.toggle(boton.dataset.ajuste, activo);
  });
  aplicar();

  document.querySelectorAll('[data-ajuste]').forEach((boton) => boton.addEventListener('click', () => {
    ajustes[boton.dataset.ajuste] = !ajustes[boton.dataset.ajuste];
    guardar(ajustes);
    aplicar();
  }));

  const boton = document.querySelector('#boton-ayudas');
  const panel = document.querySelector('#panel-ayudas');
  boton.addEventListener('click', () => {
    panel.hidden = !panel.hidden;
    boton.setAttribute('aria-expanded', String(!panel.hidden));
  });

  const voz = document.querySelector('#boton-voz');
  if ('speechSynthesis' in window) {
    speechSynthesis.cancel();
    voz.addEventListener('click', leerEnVozAlta);
  } else {
    voz.remove();
  }
}
