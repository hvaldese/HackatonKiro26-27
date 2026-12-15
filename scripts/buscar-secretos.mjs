// Busca contraseñas, claves y tokens escritos en los ficheros del proyecto.
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';

const PATRONES = [
  ['Clave de acceso de AWS', /\b(AKIA|ASIA)[0-9A-Z]{16}\b/],
  ['Clave privada', /-----BEGIN [A-Z ]*PRIVATE KEY-----/],
  ['Token de GitHub', /\bgh[pousr]_[A-Za-z0-9]{36,}\b/],
  ['Contraseña o clave escrita en el código',
    /\b(password|contrase[nñ]a|secret|api[_-]?key|token)\b["']?\s*[:=]\s*["'][^"'\s]{8,}["']/i],
];

const ficheros = execFileSync('git', ['ls-files', '-co', '--exclude-standard', '-z'], { encoding: 'utf8' })
  .split('\0')
  .filter((f) => /\.(m?js|json|html|css|md|txt|ya?ml)$/.test(f) && !f.startsWith('src/vendor/'));

let encontrados = 0;
for (const fichero of ficheros) {
  let texto;
  try { texto = readFileSync(fichero, 'utf8'); } catch { continue; } // borrado pero aún en el índice
  texto.split('\n').forEach((linea, i) => {
    for (const [nombre, patron] of PATRONES) {
      if (patron.test(linea)) {
        encontrados += 1;
        console.error(`${fichero}:${i + 1}  ${nombre}`);
      }
    }
  });
}
console.log(encontrados ? `Revisa ${encontrados} posible(s) secreto(s).` : `Sin secretos en ${ficheros.length} ficheros.`);
process.exitCode = encontrados ? 1 : 0;
