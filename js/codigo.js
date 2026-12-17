/* NORTH · Código de recuperación sin servidor */
//
// El código NO apunta a datos guardados en ningún sitio: ES los datos, comprimidos.
// Guarda: curso (1-4 = 1.º a 4.º ESO, 5-6 = 1.º y 2.º Bachillerato),
// puntos de los 6 tipos RIASEC (0-10 cada uno),
// meta elegida (0 = sin meta, 1..N = profesión) y ruta (0 o 1).
// 7 caracteres en Base32 de Crockford = 35 bits: 29 de datos + 6 de control.
// Alfabeto de Douglas Crockford (https://www.crockford.com/base32.html): sin I, L, O ni U,
// para que no se confundan al apuntarlo a mano.

const ALFABETO = '0123456789ABCDEFGHJKMNPQRSTVWXYZ';
const MAX_METAS = 18;          // 0 (sin meta) + hasta 17 profesiones
const TIPOS = ['R', 'I', 'A', 'S', 'E', 'C'];
const CURSOS = 6;               // 4 de ESO + 2 de Bachillerato

// control(n): 6 bits de control calculados a partir del número n. Si al leer el código no coinciden,
// es que se copió mal. Multiplica por la constante de Knuth (0x9E3779B1) y se queda con los 6 bits altos.
function control(n) {
  return Math.imul(n, 0x9E3779B1) >>> 26;
}

// crearCodigo({ curso, puntos, meta, ruta }): convierte los datos del alumno en un código 'XXXX-XXX'.
// Junta todo en un único número (como cifras de distinta base) y lo escribe en base 32.
function crearCodigo({ curso, puntos, meta = 0, ruta = 0 }) {
  let n = 0;
  for (const t of TIPOS) n = n * 11 + puntos[t];   // 11^6 combinaciones
  n = n * CURSOS + (curso - 1);
  n = n * MAX_METAS + meta;
  n = n * 2 + ruta;
  let total = n * 64 + control(n);                 // 35 bits
  let txt = '';
  for (let i = 0; i < 7; i++) {
    txt = ALFABETO[total % 32] + txt;
    total = Math.floor(total / 32);
  }
  return txt.slice(0, 4) + '-' + txt.slice(4);
}

// leerCodigo(codigo): hace el camino inverso. Devuelve { curso, puntos, meta, ruta },
// o null si el código está mal copiado. Acepta minúsculas, espacios y O por 0 o I/L por 1.
function leerCodigo(codigo) {
  const limpio = String(codigo).toUpperCase()
    .replace(/[\s-]/g, '').replace(/O/g, '0').replace(/[IL]/g, '1');
  if (limpio.length !== 7) return null;
  let total = 0;
  for (const c of limpio) {
    const v = ALFABETO.indexOf(c);
    if (v < 0) return null;
    total = total * 32 + v;
  }
  let n = Math.floor(total / 64);
  if (control(n) !== total % 64) return null;      // código mal copiado
  const ruta = n % 2; n = Math.floor(n / 2);
  const meta = n % MAX_METAS; n = Math.floor(n / MAX_METAS);
  const curso = (n % CURSOS) + 1; n = Math.floor(n / CURSOS);
  if (n >= 11 ** 6) return null;
  const valores = [];
  for (let i = 0; i < 6; i++) { valores.unshift(n % 11); n = Math.floor(n / 11); }
  const puntos = {};
  TIPOS.forEach((t, i) => puntos[t] = valores[i]);
  return { curso, puntos, meta, ruta };
}

// Se usa en el navegador (window.NORTH.codigo) y también en Node para las pruebas automáticas.
if (typeof window !== 'undefined') {
  window.NORTH = window.NORTH || {};
  window.NORTH.codigo = { crear: crearCodigo, leer: leerCodigo };
}
if (typeof module !== 'undefined') module.exports = { crearCodigo, leerCodigo };
