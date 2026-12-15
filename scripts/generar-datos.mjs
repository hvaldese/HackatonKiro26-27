// Genera data/datos-demo.json con personas, domicilios y NIF ficticios.
// Usa las mismas reglas que la aplicación, así que los datos siempre son coherentes.
import { writeFileSync } from 'node:fs';
import { crearAlmacen, memoria } from '../src/js/datos/almacen.js';
import { crearServicio } from '../src/js/datos/servicio.js';
import { controlEntidad, nifDePrueba } from '../src/js/dominio/nif.js';

let hoy = '2026-12-10';
const servicio = crearServicio(crearAlmacen(memoria()), { hoy: () => hoy });
const eur = (importe) => Math.round(importe * 100);

servicio.guardarEntidad({
  denominacion: 'Asociación Viento Amigo (entidad ficticia)',
  nif: `G0000001${controlEntidad('0000001')}`,
  direccion: 'Calle Inventada, 12', codigoPostal: '50001', municipio: 'Zaragoza',
  telefono: '900000000',
  finalidad: 'Apoyo escolar y comedor para niñas y niños en situación de vulnerabilidad',
  representante: 'Pilar Ejemplo Muestra', cargo: 'Presidenta',
  acogidaLey49: true, fechaAcogida: '2019-03-01',
}, true);

// [nombre, apellidos, dirección, CP, municipio, { año: [[mes-día, importe, forma], ...] }]
const PERSONAS = [
  ['Lucía', 'Prueba Cierzo', 'Avenida Imaginaria, 3', '50010', 'Zaragoza',
    { 2024: [['05-10', 200, 'transferencia']], 2025: [['05-12', 300, 'transferencia']], 2026: [['05-11', 450, 'transferencia']] }],
  ['Andrés', 'Ficticio Moncayo', 'Calle del Boceto, 8', '50500', 'Tarazona',
    { 2025: [['11-28', 60, 'bizum']], 2026: [['03-02', 50, 'bizum'], ['11-27', 100, 'bizum']] }],
  ['Nuria', 'Muestra Íñiguez', 'Plaza del Ensayo, 1', '22001', 'Huesca',
    { 2024: [['12-01', 500, 'tarjeta']], 2025: [['12-02', 400, 'tarjeta']], 2026: [['12-01', 600, 'tarjeta']] }],
  ['Omar', 'Simulado Benali', 'Calle Maqueta, 22', '44001', 'Teruel',
    { 2026: [['09-15', 250, 'transferencia']] }],
  ['Teresa', 'Demo Peñaflor', 'Paseo del Borrador, 5', '50008', 'Zaragoza',
    { 2024: [['02-14', 1000, 'transferencia']], 2025: [['02-14', 1000, 'transferencia']], 2026: [['02-13', 1200, 'transferencia']] }],
  ['Hugo', 'Modelo Garcés', 'Calle Supuesta, 17', '31001', 'Pamplona',
    { 2025: [['07-01', 40, 'efectivo']], 2026: [['07-03', 35, 'efectivo']] }],
  ['Carmen', 'Hipótesis Roldán', 'Ronda del Prototipo, 40', '28001', 'Madrid',
    { 2026: [['04-20', 75.5, 'tarjeta'], ['10-20', 75.5, 'tarjeta']] }],
  ['Iker', 'Plantilla Sanz', 'Calle Esquema, 9', '26001', 'Logroño',
    { 2024: [['06-30', 150, 'bizum']], 2025: [['06-30', 150, 'bizum']] }],
];

PERSONAS.forEach(([nombre, apellidos, direccion, codigoPostal, municipio, anios], i) => {
  const donante = servicio.guardarDonante({
    tipo: 'fisica', nombre, apellidos, razonSocial: '', nif: nifDePrueba('fisica', i + 1),
    direccion, codigoPostal, municipio,
  }, true);
  Object.entries(anios).forEach(([anio, lista]) => lista.forEach(([dia, importe, formaPago]) => {
    servicio.registrarDonacion({ donanteId: donante.id, fecha: `${anio}-${dia}`, importe: eur(importe), formaPago, irrevocable: true });
  }));
});

const empresa = servicio.guardarDonante({
  tipo: 'juridica', nombre: '', apellidos: '', razonSocial: 'Talleres Inexistentes del Ebro, S.L.',
  nif: nifDePrueba('juridica', 2), direccion: 'Polígono Irreal, nave 4', codigoPostal: '50197', municipio: 'Zaragoza',
}, true);
[['2024-11-05', 1500], ['2025-11-05', 1800], ['2026-11-05', 2000]].forEach(([fecha, importe]) => {
  servicio.registrarDonacion({ donanteId: empresa.id, fecha, importe: eur(importe), formaPago: 'transferencia', irrevocable: true });
});

// Dos donaciones periódicas: los cobros de diciembre quedan pendientes para enseñarlos en la demo.
hoy = '2026-11-30';
[['P0007', 'mensual', '2026-01-15', 20, 'domiciliacion'], ['P0002', 'trimestral', '2026-03-12', 30, 'domiciliacion']]
  .forEach(([donanteId, periodicidad, inicio, importe, formaPago]) => {
    servicio.crearPlan({ donanteId, periodicidad, inicio, importe: eur(importe), formaPago, irrevocable: true });
    servicio.registrarCobros(servicio.estado.planes.at(-1).id);
  });

// Dos certificados ya emitidos.
hoy = '2026-12-01';
servicio.emitirIndividual(servicio.donacionesDe('P0004')[0].id);
servicio.emitirAnual('P0005', 2026);

const destino = new URL('../data/datos-demo.json', import.meta.url);
writeFileSync(destino, `${JSON.stringify(servicio.estado, null, 2)}\n`);
console.log(`Creado data/datos-demo.json: ${servicio.estado.donantes.length} donantes y ${servicio.estado.donaciones.length} donaciones.`);
