// Servidor local sin dependencias. Solo publica src/, data/ y la portada.
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, normalize, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const RAIZ = resolve(fileURLToPath(new URL('..', import.meta.url)));
const PUERTO = Number(process.env.PORT ?? 8000);
const PUBLICAS = ['src', 'data'].map((c) => resolve(RAIZ, c) + sep);
const TIPOS = {
  '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8', '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml', '.png': 'image/png', '.woff2': 'font/woff2',
};

createServer(async (peticion, respuesta) => {
  try {
    const { pathname } = new URL(peticion.url, 'http://localhost');
    if (pathname === '/') {
      respuesta.writeHead(302, { Location: '/src/' }).end();
      return;
    }
    const pedida = decodeURIComponent(pathname).replace(/\/$/, '/index.html');
    const ruta = resolve(RAIZ, `.${normalize(`/${pedida}`)}`);
    if (!PUBLICAS.some((carpeta) => ruta.startsWith(carpeta))) throw new Error('Fuera de las carpetas públicas');
    const contenido = await readFile(ruta);
    respuesta.writeHead(200, {
      'Content-Type': TIPOS[extname(ruta)] ?? 'application/octet-stream',
      'X-Content-Type-Options': 'nosniff',
      'Cache-Control': 'no-store',
    }).end(contenido);
  } catch {
    respuesta.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' }).end('No encontrado');
  }
}).listen(PUERTO, '127.0.0.1', () => {
  console.log(`Recibí está en marcha: http://localhost:${PUERTO}/src/  (Ctrl+C para parar)`);
});
