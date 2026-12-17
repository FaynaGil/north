/* NORTH · Programación principal
   Web de una sola página: cada pantalla es una ruta (#test, #perfil...).
   No hay servidor: todo se calcula en el navegador.
   Todo el código está dentro de una función que se ejecuta al cargar (IIFE),
   para que sus variables no choquen con las de otros archivos.

   Índice del archivo:
   1. Estado del estudiante (guardar, cargar y borrar)
   2. Cálculos (puntos, perfil, afinidad, código)
   3. Utilidades de pantalla (pintar, avisos, código de recuperación)
   4. Pantallas: 01 Inicio · 02 Test · 03 Test completado · 04 Mi perfil ·
      05 Profesiones · 06 Ficha de profesión · 08 Estudios · 07 Mi camino
   5. Salir y borrar
   6. Rutas (qué pantalla se pinta según la dirección) */

(function () {
  'use strict';

  const D = window.NORTH;
  const $main = document.getElementById('contenido');
  const $nav = document.getElementById('barra-nav');
  const $avisos = document.getElementById('avisos');
  const CLAVE = 'north';
  const CLAVE_RECORDAR = 'north-recordar';

  /* =========================================================
     1. Estado del estudiante
     Se guarda en sessionStorage: se borra al cerrar el navegador.
     Solo si el alumno lo pide (dispositivo propio) se usa localStorage.
     ========================================================= */
  // estadoVacio(): devuelve el estado de un alumno que acaba de llegar.
  const estadoVacio = () => ({
    curso: null,        // 1 a 4 = 1.º a 4.º ESO · 5 y 6 = 1.º y 2.º Bachillerato
    respuestas: {},     // { idPregunta: 0 | 1 | 2 }
    indice: 0,          // pregunta en la que va el test
    puntos: null,       // { R, I, A, S, E, C } de 0 a 10
    meta: null,         // id de la profesión elegida
    ruta: 0             // camino elegido (0 o 1)
  });

  // recordarActivo(): true si el alumno marcó «Recordarme en este dispositivo».
  // try/catch: en modo privado algunos navegadores no dejan usar el almacenamiento.
  function recordarActivo() {
    try { return localStorage.getItem(CLAVE_RECORDAR) === '1'; } catch (e) { return false; }
  }

  // cargar(): lee el estado guardado (primero la sesión, después el dispositivo si lo pidió).
  function cargar() {
    try {
      const txt = sessionStorage.getItem(CLAVE) || (recordarActivo() ? localStorage.getItem(CLAVE) : null);
      return txt ? Object.assign(estadoVacio(), JSON.parse(txt)) : estadoVacio();
    } catch (e) { return estadoVacio(); }
  }

  let estado = cargar();

  // guardar(): guarda el estado actual en la sesión (y en el dispositivo si lo pidió).
  function guardar() {
    const txt = JSON.stringify(estado);
    try {
      sessionStorage.setItem(CLAVE, txt);
      if (recordarActivo()) localStorage.setItem(CLAVE, txt);
    } catch (e) { /* modo privado: la app sigue funcionando sin guardar */ }
  }

  // borrarTodo(): elimina cualquier dato del alumno del navegador (botón «Salir y borrar»).
  function borrarTodo() {
    try {
      sessionStorage.removeItem(CLAVE);
      localStorage.removeItem(CLAVE);
      localStorage.removeItem(CLAVE_RECORDAR);
    } catch (e) { /* nada */ }
    estado = estadoVacio();
  }

  /* =========================================================
     2. Cálculos (diseño conceptual, apartados 8.3 y 8.4)
     ========================================================= */

  // calcularPuntos(respuestas): suma los puntos de cada tipo RIASEC (de 0 a 10).
  // respuestas = { idPregunta: 0 | 1 | 2 }.
  function calcularPuntos(respuestas) {
    const puntos = { R: 0, I: 0, A: 0, S: 0, E: 0, C: 0 };
    for (const p of D.preguntas) puntos[p.tipo] += respuestas[p.id] || 0;
    return puntos;
  }

  // tiposPrincipales(puntos): las dos letras con más puntos, p. ej. ['S', 'I'].
  // En empate manda el orden R-I-A-S-E-C, para que el código siempre dé el mismo perfil.
  function tiposPrincipales(puntos) {
    return [...D.ordenTipos].sort((a, b) => puntos[b] - puntos[a] || D.ordenTipos.indexOf(a) - D.ordenTipos.indexOf(b)).slice(0, 2);
  }

  // perfilPlano(puntos): true si los intereses salen muy repartidos, es decir, si ningún
  // tipo pasa de 4 puntos o los dos principales no se distinguen del tercero.
  function perfilPlano(puntos) {
    const v = Object.values(puntos).sort((a, b) => b - a);
    return v[0] <= 4 || v[1] - v[2] <= 0 && v[0] - v[2] <= 1;
  }

  // afinidad(puntos, codigo): % de encaje entre el perfil y un código de dos letras (p. ej. 'SI').
  // Fórmula de la PEC2: (puntos 1.ª letra × 2 + puntos 2.ª letra) ÷ 30 × 100.
  function afinidad(puntos, codigo) {
    return Math.round((puntos[codigo[0]] * 2 + puntos[codigo[1]]) / 30 * 100);
  }

  // profesionesOrdenadas(): lista de { p: profesión, af: afinidad } de mayor a menor afinidad.
  function profesionesOrdenadas() {
    return D.profesiones
      .map(p => ({ p, af: afinidad(estado.puntos, p.codigo) }))
      .sort((a, b) => b.af - a.af || a.p.nombre.localeCompare(b.p.nombre, 'es'));
  }

  // buscarProfesion(id): la profesión con ese id, o undefined si no existe.
  function buscarProfesion(id) { return D.profesiones.find(p => p.id === id); }

  // etapasDe(profesion, iRuta): las etapas del camino iRuta (0 o 1) de una profesión,
  // con las etapas compartidas (Bachillerato, PAU) sustituidas por sus datos completos.
  function etapasDe(profesion, iRuta) {
    const ruta = profesion.rutas[iRuta] || profesion.rutas[0];
    return ruta.etapas.map(e => typeof e === 'string' ? D.etapas[e] : conCentrosFP(e));
  }

  // conCentrosFP(e): si la etapa e es un ciclo de FP, le pone los centros reales de la oferta
  // oficial (ciclos_fp.js). Así los centros se mantienen en un único sitio.
  function conCentrosFP(e) {
    if (e.via !== 'FP' || !D.ciclosFP) return e;
    const nivel = e.nombre.slice(0, 4), nombre = e.nombre.slice(5);
    const c = D.ciclosFP.find(x => x.nivel === nivel && x.nombre === nombre);
    if (!c) return e;
    return Object.assign({}, e, { centros: c.centros.map(([id, modalidad]) => Object.assign({ modalidad }, D.centrosFP[id])) });
  }

  // codigoActual(): el código de recuperación del alumno (XXXX-XXX), o null sin test hecho.
  // La meta se guarda como posición en la lista de profesiones (0 = sin meta).
  function codigoActual() {
    if (!estado.puntos || !estado.curso) return null;
    const iMeta = estado.meta ? D.profesiones.findIndex(p => p.id === estado.meta) + 1 : 0;
    return D.codigo.crear({ curso: estado.curso, puntos: estado.puntos, meta: Math.max(iMeta, 0), ruta: estado.ruta || 0 });
  }

  // recuperarDesdeCodigo(txt): lee un código y, si es válido, restaura curso, puntos, meta y ruta.
  // Devuelve true o false.
  function recuperarDesdeCodigo(txt) {
    const datos = D.codigo.leer(txt);
    if (!datos) return false;
    const prof = datos.meta ? D.profesiones[datos.meta - 1] : null;
    estado = estadoVacio();
    estado.curso = datos.curso;
    estado.puntos = datos.puntos;
    estado.indice = D.preguntas.length;
    estado.meta = prof ? prof.id : null;
    estado.ruta = prof && prof.rutas[datos.ruta] ? datos.ruta : 0;
    guardar();
    return true;
  }

  /* =========================================================
     3. Utilidades
     ========================================================= */
  // esc(t): escapa < > & " ' para mostrar texto dentro del HTML sin riesgo.
  function esc(t) {
    return String(t).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  }
  // anunciar(txt): lee el texto en voz alta en lectores de pantalla (zona aria-live).
  function anunciar(txt) { $avisos.textContent = ''; setTimeout(() => { $avisos.textContent = txt; }, 50); }
  // toast(txt): muestra un aviso breve abajo de la pantalla y también lo anuncia.
  function toast(txt) {
    const t = document.createElement('div');
    t.className = 'toast'; t.setAttribute('role', 'status'); t.textContent = txt;
    document.body.appendChild(t);
    setTimeout(() => t.remove(), 2600);
  }
  // ir(ruta): cambia de pantalla cambiando la dirección (#ruta). El router hace el resto.
  function ir(ruta) { location.hash = '#' + (ruta || 'inicio'); }
  // nombreCurso(c): texto del curso, p. ej. 3 → '3.º ESO', 6 → '2.º Bachillerato'.
  function nombreCurso(c) { return c <= 4 ? c + '.º ESO' : (c - 4) + '.º Bachillerato'; }
  // enBachillerato(): true si el alumno está en 1.º o 2.º de Bachillerato.
  const enBachillerato = () => estado.curso >= 5;
  // anos(n): duración en texto: 1 → '1 año', 1.5 → '1,5 años'.
  function anos(n) { return n === 0 ? '' : (n === 1 ? '1 año' : (Number.isInteger(n) ? n + ' años' : String(n).replace('.', ',') + ' años')); }
  // nombrePerfil(top): nombre del perfil, sustantivo del 1.º tipo + adjetivo del 2.º.
  function nombrePerfil(top) { return D.tipos[top[0]].sustantivo + ' ' + D.tipos[top[1]].adjetivo; }

  // pintar(html, titulo): pone el HTML de una pantalla, cambia el título de la pestaña,
  // sube arriba y lleva el foco al h1 (para teclado y lectores de pantalla).
  function pintar(html, titulo) {
    $main.innerHTML = '<div class="pantalla">' + html + '</div>';
    document.title = titulo + ' · NORTH';
    const h1 = $main.querySelector('h1');
    if (h1) { h1.setAttribute('tabindex', '-1'); h1.focus({ preventScroll: true }); }
    window.scrollTo(0, 0);
  }

  // cajaCodigo(titulo): HTML del recuadro con el código de recuperación y sus botones.
  function cajaCodigo(titulo) {
    const cod = codigoActual();
    return `
      <div class="caja-codigo">
        <p><strong>${esc(titulo)}</strong></p>
        <p class="codigo-grande" aria-label="Código: ${esc(cod.split('').join(' '))}">${esc(cod)}</p>
        <p style="font-size:.9rem">Apúntalo en tu cuaderno o agenda. Escríbelo en NORTH desde cualquier dispositivo para seguir donde lo dejaste.</p>
        <div class="acciones no-imprimir">
          <button class="boton secundario" data-accion="copiar">Copiar</button>
          <button class="boton secundario" data-accion="descargar">Descargar</button>
        </div>
      </div>`;
  }

  // accionesCodigo(): da vida a los botones Copiar y Descargar del recuadro del código.
  function accionesCodigo() {
    $main.querySelectorAll('[data-accion="copiar"]').forEach(b => b.addEventListener('click', async () => {
      try { await navigator.clipboard.writeText(codigoActual()); toast('Código copiado'); }
      catch (e) { toast('No se ha podido copiar. Apúntalo a mano.'); }
    }));
    $main.querySelectorAll('[data-accion="descargar"]').forEach(b => b.addEventListener('click', () => {
      const texto = 'Mi código de NORTH: ' + codigoActual() + '\nEscríbelo en NORTH para recuperar tu perfil y tu meta.\n';
      const a = document.createElement('a');
      a.href = URL.createObjectURL(new Blob([texto], { type: 'text/plain' }));
      a.download = 'mi-codigo-north.txt';
      document.body.appendChild(a); a.click(); a.remove();
    }));
  }

  /* =========================================================
     4. Pantallas
     ========================================================= */

  // pantallaInicio(): bienvenida, elección de curso (obligatoria) y entrada con código.
  function pantallaInicio() {
    const opcion = (c, txt) => `
      <label><input type="radio" name="curso" value="${c}" ${estado.curso === c ? 'checked' : ''}><span>${txt}<span class="oculto-visual"> ${c <= 4 ? 'de ESO' : 'de Bachillerato'}</span></span></label>`;
    const cursos = `
      <p class="subgrupo-curso" aria-hidden="true">ESO</p>
      <div class="opciones-curso">${[1, 2, 3, 4].map(c => opcion(c, c + '.º')).join('')}</div>
      <p class="subgrupo-curso" aria-hidden="true">Bachillerato</p>
      <div class="opciones-curso dos">${[5, 6].map(c => opcion(c, (c - 4) + '.º')).join('')}</div>`;
    pintar(`
      <section class="inicio">
        <div class="ilustracion"><img src="img/montana.svg" alt="" width="440" height="400" style="width:100%;height:auto"></div>
        <div>
          <img class="logo-inicio" src="img/logo.svg" alt="" width="72" height="60">
          <h1>Encuentra <span>tu norte</span></h1>
          <p>Descubre qué te gusta, explora profesiones y mira en la montaña el camino de estudios para llegar a tu meta en Gran Canaria.</p>
          <p style="font-size:.9rem">Para estudiantes de ESO y Bachillerato. Son 30 frases, unos 5 minutos. No necesitas registrarte ni dar tu nombre.</p>
          <form id="form-inicio" novalidate>
            <fieldset class="grupo-curso">
              <legend>¿En qué curso estás?</legend>
              ${cursos}
            </fieldset>
            <p class="error" id="error-curso" hidden>Elige tu curso para empezar.</p>
            <button class="boton ancho" type="submit">Comenzar</button>
          </form>
          <details class="recuperar" ${estado.puntos ? '' : ''}>
            <summary>Ya tengo un código</summary>
            <form id="form-codigo" novalidate>
              <label for="codigo">Escribe tu código de 7 caracteres</label>
              <div class="campo-codigo">
                <input id="codigo" name="codigo" inputmode="text" autocomplete="off" autocapitalize="characters" spellcheck="false" maxlength="9" placeholder="K7M4-QXT" aria-describedby="error-codigo">
                <button class="boton" type="submit">Entrar</button>
              </div>
              <p class="error" id="error-codigo" hidden>Ese código no es válido. Revisa que esté bien copiado.</p>
            </form>
          </details>
        </div>
      </section>`, 'Inicio');

    document.getElementById('form-inicio').addEventListener('submit', ev => {
      ev.preventDefault();
      const sel = $main.querySelector('input[name="curso"]:checked');
      if (!sel) { const e = document.getElementById('error-curso'); e.hidden = false; anunciar(e.textContent); return; }
      const curso = Number(sel.value);
      estado = estadoVacio();
      estado.curso = curso;
      guardar();
      ir('test');
    });
    document.getElementById('form-codigo').addEventListener('submit', ev => {
      ev.preventDefault();
      const txt = document.getElementById('codigo').value;
      if (recuperarDesdeCodigo(txt)) {
        toast('¡Bienvenido/a de nuevo!');
        ir(estado.meta ? 'camino' : 'perfil');
      } else {
        const e = document.getElementById('error-codigo'); e.hidden = false;
        document.getElementById('codigo').setAttribute('aria-invalid', 'true');
        anunciar(e.textContent);
      }
    });
  }

  // Las tres respuestas del test y sus puntos (sin opción neutra: ver memoria, apartado 15.3).
  const OPCIONES = [
    { valor: 2, texto: 'Me encanta', cara: '😍' },
    { valor: 1, texto: 'Me gusta', cara: '🙂' },
    { valor: 0, texto: 'No me gusta', cara: '😕' }
  ];

  // pantallaTest(): una frase por pantalla, con barra de progreso y botón para volver.
  // Al responder la 30.ª calcula los puntos y pasa a «Test completado».
  function pantallaTest() {
    if (!estado.curso) return ir('');
    const total = D.ordenTest.length;
    if (estado.indice >= total) estado.indice = total - 1;
    const i = estado.indice;
    const id = D.ordenTest[i];
    const pregunta = D.preguntas.find(p => p.id === id);
    const elegida = estado.respuestas[id];
    const pct = Math.round(i / total * 100);

    pintar(`
      <section class="test">
        <button class="enlace-volver" id="volver-test">‹ ${i === 0 ? 'Inicio' : 'Anterior'}</button>
        <h1>Descubre tu perfil</h1>
        <div class="progreso-test">
          <p class="texto-progreso" id="texto-progreso">Pregunta ${i + 1} de ${total}</p>
          <div class="barra" role="progressbar" aria-labelledby="texto-progreso" aria-valuemin="0" aria-valuemax="${total}" aria-valuenow="${i}"><span style="width:${pct}%"></span></div>
        </div>
        <p class="pregunta-test" id="pregunta">¿Te gusta… <br>${esc(pregunta.texto.toLowerCase())}?</p>
        <div class="respuestas" role="group" aria-labelledby="pregunta">
          ${OPCIONES.map(o => `
            <button class="respuesta" data-valor="${o.valor}" aria-pressed="${elegida === o.valor}">
              <span class="cara" aria-hidden="true">${o.cara}</span>${o.texto}
            </button>`).join('')}
        </div>
        <p style="font-size:.85rem;margin-top:1.25rem">No hay respuestas buenas ni malas. Responde pensando en lo que te gusta, no en lo que se te da bien.</p>
      </section>`, 'Test · pregunta ' + (i + 1));

    document.getElementById('volver-test').addEventListener('click', () => {
      if (estado.indice === 0) return ir('');
      estado.indice--; guardar(); pantallaTest();
    });
    $main.querySelectorAll('.respuesta').forEach(b => b.addEventListener('click', () => {
      estado.respuestas[id] = Number(b.dataset.valor);
      if (estado.indice < total - 1) {
        estado.indice++;
        guardar();
        pantallaTest();
        anunciar('Pregunta ' + (estado.indice + 1) + ' de ' + total);
      } else {
        estado.puntos = calcularPuntos(estado.respuestas);
        estado.indice = total;
        estado.meta = null; estado.ruta = 0;
        guardar();
        ir('completado');
      }
    }));
  }

  // pantallaCompletado(): enhorabuena y código de recuperación en grande.
  function pantallaCompletado() {
    pintar(`
      <section class="completado">
        <div class="bandera-grande" aria-hidden="true">
          <svg width="90" height="90" viewBox="0 0 24 24" fill="#fff"><path d="M5 22V3h1v1h12l-2.5 4L18 12H6v10Z"/></svg>
        </div>
        <h1>¡Test completado!</h1>
        <p>Hemos analizado tus respuestas. Descubre tus resultados.</p>
        ${cajaCodigo('Tu código para volver a ver tus resultados')}
        <a class="boton ancho" href="#perfil">Ver mis resultados</a>
      </section>`, 'Test completado');
    accionesCodigo();
  }

  // pantallaPerfil(): gráfico de los 6 tipos, perfil, fortalezas, código y «Salir y borrar».
  function pantallaPerfil() {
    const top = tiposPrincipales(estado.puntos);
    const t1 = D.tipos[top[0]], t2 = D.tipos[top[1]];
    const barras = D.ordenTipos.map(l => {
      const t = D.tipos[l], v = estado.puntos[l];
      return `<li class="${top.includes(l) ? 'destacado' : ''}">
        <span class="nombre-tipo">${esc(t.nombre)} <span class="oculto-visual">(${t.riasec})</span></span>
        <span class="barra" aria-hidden="true"><span style="width:${v * 10}%"></span></span>
        <span class="valor">${v}<span class="oculto-visual"> de 10</span></span></li>`;
    }).join('');

    pintar(`
      <section class="pila">
        <div class="perfil-cabecera">
          <p class="tipo-perfil">Tu perfil · ${esc(t1.letra + t2.letra)} · ${esc(t1.nombre)} y ${esc(t2.nombre)}</p>
          <h1>${esc(nombrePerfil(top))}</h1>
          <p style="margin:0">${esc(t1.descripcion)} ${esc(t2.descripcion.replace('Te gusta', 'También te gusta'))}</p>
        </div>
        ${perfilPlano(estado.puntos) ? `<div class="aviso" role="note"><strong>Tus intereses están muy repartidos.</strong> Es normal si todavía no sabes qué quieres estudiar. Usa este perfil como punto de partida: abre <a href="#estudios">Estudios</a> y mira de qué va cada opción, o repite el test pensando en lo que más disfrutas hacer en tu tiempo libre.</div>` : ''}
        <div class="rejilla-perfil">
          <div class="tarjeta">
            <h2 style="font-size:1.15rem">Tus intereses</h2>
            <ul class="grafico-tipos" aria-label="Puntos en cada tipo de interés, de 0 a 10">${barras}</ul>
          </div>
          <div class="tarjeta pila">
            <div><h2 style="font-size:1.15rem">Tus fortalezas principales</h2>
              <div class="chips">${[...t1.fortalezas, ...t2.fortalezas].map(f => `<span class="etiqueta">${esc(f)}</span>`).join('')}</div></div>
            <div><h2 style="font-size:1.15rem">Lo que te motiva</h2>
              <div class="chips">${[t1.motivacion, t2.motivacion].map(f => `<span class="etiqueta">${esc(f)}</span>`).join('')}</div></div>
          </div>
          <p class="aviso ancho-completo">Esto es solo una orientación para ayudarte a explorar, no una decisión. Tus gustos pueden cambiar, y puedes repetir el test cuando quieras.</p>
          ${enBachillerato()
            ? `<div class="ancho-completo acciones-ficha"><a class="boton" href="#estudios" style="flex:1">Ver grados que encajan contigo</a><a class="boton secundario" href="#profesiones" style="flex:1">Ver profesiones</a></div>`
            : `<div class="ancho-completo acciones-ficha"><a class="boton" href="#profesiones" style="flex:1">Ver profesiones recomendadas</a><a class="boton secundario" href="#estudios" style="flex:1">Ver grados universitarios</a></div>`}
          <div class="tarjeta ancho-completo pila">
            ${cajaCodigo('Tu código')}
            <label class="recordar"><input type="checkbox" id="recordar" ${recordarActivo() ? 'checked' : ''}>
              <span>Recordarme en este dispositivo. <strong>Márcalo solo si es tu móvil u ordenador</strong>, nunca en un ordenador del instituto.</span></label>
            <div class="acciones-ficha no-imprimir">
              <button class="boton secundario" id="repetir">Repetir el test</button>
              <button class="boton peligro" id="salir">Salir y borrar</button>
            </div>
          </div>
        </div>
      </section>`, 'Mi perfil');
    accionesCodigo();

    document.getElementById('recordar').addEventListener('change', ev => {
      try {
        if (ev.target.checked) { localStorage.setItem(CLAVE_RECORDAR, '1'); guardar(); toast('NORTH te recordará en este dispositivo'); }
        else { localStorage.removeItem(CLAVE_RECORDAR); localStorage.removeItem(CLAVE); toast('Ya no se recordará en este dispositivo'); }
      } catch (e) { toast('Este navegador no permite recordar datos'); }
    });
    document.getElementById('repetir').addEventListener('click', () => {
      const curso = estado.curso;
      estado = estadoVacio(); estado.curso = curso; guardar(); ir('test');
    });
    document.getElementById('salir').addEventListener('click', abrirSalir);
  }

  // ---------- 05 Profesiones ----------
  let filtroTipo = 'recomendadas';
  let filtroVia = 'todas';

  // pantallaProfesiones(): profesiones por afinidad, con filtros por tipo y por vía (FP o universidad).
  function pantallaProfesiones() {
    const lista = profesionesOrdenadas();
    let visibles = lista;
    if (filtroTipo === 'recomendadas') visibles = lista.slice(0, 6);
    else if (filtroTipo !== 'todas') visibles = lista.filter(x => x.p.codigo.includes(filtroTipo));
    if (filtroVia !== 'todas') visibles = visibles.filter(x => x.p.rutas.some(r => etapasDe(x.p, x.p.rutas.indexOf(r)).some(e => e.via === filtroVia)));

    const botonesTipo = [['recomendadas', 'Recomendadas'], ['todas', 'Todas (' + lista.length + ')'], ...D.ordenTipos.map(l => [l, D.tipos[l].nombre])]
      .map(([v, t]) => `<button class="filtro" data-tipo="${v}" aria-pressed="${filtroTipo === v}">${esc(t)}</button>`).join('');
    const botonesVia = [['todas', 'Universidad y FP'], ['Universidad', 'Universidad'], ['FP', 'FP']]
      .map(([v, t]) => `<button class="filtro" data-via="${v}" aria-pressed="${filtroVia === v}">${esc(t)}</button>`).join('');

    pintar(`
      <section>
        <h1>Profesiones que pueden encajar contigo</h1>
        <p>Ordenadas por afinidad con tu perfil. Todas se pueden estudiar de principio a fin en Gran Canaria.</p>
        <div class="filtros" role="group" aria-label="Filtrar por tipo de interés">${botonesTipo}</div>
        <div class="filtros" role="group" aria-label="Filtrar por tipo de estudios" style="margin-top:-.25rem">${botonesVia}</div>
        <p class="oculto-visual" aria-live="polite">${visibles.length} profesiones</p>
        ${visibles.length ? `<ul class="lista-profesiones">
          ${visibles.map(({ p, af }) => `
            <li><a class="profesion-item ${estado.meta === p.id ? 'es-meta' : ''}" href="#profesion-${p.id}">
              <span class="icono" aria-hidden="true">${p.icono}</span>
              <span class="info">
                <span class="nombre">${esc(p.nombre)}</span>
                <span class="afinidad">${af}% de afinidad${estado.meta === p.id ? ' · <strong>Tu meta</strong>' : ''}</span>
                <span class="mini-barra" aria-hidden="true"><span style="width:${af}%"></span></span>
              </span>
              <span class="ver" aria-hidden="true">Ver más</span>
            </a></li>`).join('')}
        </ul>` : '<p class="aviso">No hay profesiones con estos filtros. Prueba con otros.</p>'}
        <p style="margin-top:1.5rem;font-size:.9rem">¿Por qué este porcentaje? Se calcula con tus puntos en los dos tipos de interés de cada profesión (el primero cuenta el doble).</p>
      </section>`, 'Profesiones');

    $main.querySelectorAll('[data-tipo]').forEach(b => b.addEventListener('click', () => { filtroTipo = b.dataset.tipo; pantallaProfesiones(); focoFiltro('[data-tipo="' + filtroTipo + '"]'); }));
    $main.querySelectorAll('[data-via]').forEach(b => b.addEventListener('click', () => { filtroVia = b.dataset.via; pantallaProfesiones(); focoFiltro('[data-via="' + filtroVia + '"]'); }));
  }
  // focoFiltro(sel): tras repintar, devuelve el foco al botón pulsado (selector CSS sel).
  function focoFiltro(sel) { const b = $main.querySelector(sel); if (b) b.focus(); }

  // htmlCentros(centros): lista de centros con municipio, tipo (pública/privada) y modalidad.
  function htmlCentros(centros) {
    return `<ul class="centros">${centros.map(c => `<li>${esc(c.nombre)} · ${esc(c.municipio)}${c.tipo ? ` <span class="etiqueta ${c.tipo === 'Pública' ? 'verde' : 'gris'}">${esc(c.tipo)}</span>` : ''}${c.modalidad ? ` <span class="etiqueta gris">${esc(c.modalidad)}</span>` : ''}${c.confirmar ? ' <span class="por-confirmar">(pendiente de confirmar en la oferta 2026-2027)</span>' : ''}</li>`).join('')}</ul>`;
  }

  // pantallaProfesion(id): ficha de una profesión con sus caminos y el botón «Elegir como meta».
  function pantallaProfesion(id) {
    const p = buscarProfesion(id);
    if (!p) return ir('profesiones');
    const af = afinidad(estado.puntos, p.codigo);
    const t1 = D.tipos[p.codigo[0]], t2 = D.tipos[p.codigo[1]];
    const esMeta = estado.meta === p.id;

    const rutas = p.rutas.map((r, i) => `
      <div class="ruta">
        <h3>${p.rutas.length > 1 ? 'Camino ' + (i + 1) + ': ' : ''}${esc(r.nombre)}</h3>
        <ol>
          <li>${enBachillerato() ? 'Ya tienes la ESO: estás en ' + nombreCurso(estado.curso) : 'Terminar la ESO (título de Graduado en ESO)'}</li>
          ${etapasDe(p, i).map(e => `<li><strong>${esc(e.nombre)}</strong>${e.duracion ? ' · ' + anos(e.duracion) : ''}${e.opcional ? ' · opcional' : ''}
            ${htmlCentros(e.centros)}</li>`).join('')}
          <li><strong>${esc(p.nombre)}</strong></li>
        </ol>
      </div>`).join('');

    pintar(`
      <section>
        <a class="enlace-volver" href="#profesiones">‹ Profesiones</a>
        <div class="ficha">
          <div class="pila">
            <div class="ficha-cabecera">
              <span class="icono" aria-hidden="true">${p.icono}</span>
              <div><h1 style="margin:0">${esc(p.nombre)}</h1>
                <p style="margin:0">${af}% de afinidad contigo</p></div>
            </div>
            <div class="chips">
              <span class="etiqueta">${esc(t1.letra)} · ${esc(t1.nombre)}</span>
              <span class="etiqueta">${esc(t2.letra)} · ${esc(t2.nombre)}</span>
            </div>
            <p>${esc(p.descripcion)}</p>
            <p><strong>Dónde trabaja:</strong> ${esc(p.dondeTrabaja)}</p>
            <div class="acciones-ficha no-imprimir">
              ${esMeta
                ? `<a class="boton" href="#camino">Ver mi camino</a><span class="etiqueta verde" style="align-self:center">✓ Es tu meta</span>`
                : `<button class="boton" id="elegir-meta">Elegir como meta</button>`}
            </div>
          </div>
          <div class="tarjeta pila">
            <h2 style="font-size:1.25rem">Cómo llegar en Gran Canaria</h2>
            ${rutas}
          </div>
        </div>
      </section>`, p.nombre);

    const b = document.getElementById('elegir-meta');
    if (b) b.addEventListener('click', () => {
      const habiaMeta = !!estado.meta;
      estado.meta = p.id; estado.ruta = 0; guardar();
      toast(habiaMeta ? 'Has cambiado tu meta' : '¡Meta elegida!');
      ir('camino');
    });
  }

  // ---------- 08 Estudios: grados universitarios y ciclos de FP de Gran Canaria ----------
  // Añadida tras la primera prueba con una estudiante de 2.º de Bachillerato.
  let gradosRama = 'todas', gradosUni = 'todas', gradosBusca = '', gradosTodos = false;

  // htmlSueldo(miles, detalle): frase del sueldo orientativo; miles = miles de € al año,
  // detalle = de dónde sale el dato. Sin dato oficial lo dice así.
  function htmlSueldo(miles, detalle) {
    if (!miles) return '<p><strong>Sueldo orientativo:</strong> no hay dato oficial para estos estudios.</p>';
    const fmt = n => String(Math.round(n / 100) * 100).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
    return `<p class="sueldo"><strong>Sueldo orientativo:</strong> unos ${fmt(miles * 1000)} € brutos al año (unos ${fmt(miles * 1000 / 12)} € al mes) a los 4 años de terminar.
      <span class="nota">${esc(detalle)}</span></p>`;
  }

  // htmlSalidas(id): sueldo, requisitos para ejercer y másteres de la isla de un grado (salidas.js).
  function htmlSalidas(id) {
    const s = D.salidasGrados && D.salidasGrados[id];
    if (!s) return '';
    const req = s.requisitos.length
      ? `<ul class="trabajos">${s.requisitos.map(r => `<li>${esc(r)}</li>`).join('')}</ul>`
      : '<p>No hace falta ningún examen ni máster obligatorio para trabajar.</p>';
    const mas = s.masteres.length
      ? `<ul class="trabajos">${s.masteres.map(([u, n]) => `<li>${esc(n)} · ${esc(D.universidades[u].corto)}</li>`).join('')}</ul>`
      : '<p>No hay másteres de esta área en las universidades de la isla este curso.</p>';
    return `${htmlSueldo(s.sueldo, s.sueldo ? 'Media de España de quienes estudiaron ' + s.campo.toLowerCase() + ' (promoción 2019-2020).' : '')}
          <p style="margin-bottom:.25rem"><strong>¿Hace falta algo más para trabajar?</strong></p>${req}
          <p style="margin-bottom:.25rem"><strong>Másteres para especializarte en Gran Canaria:</strong></p>${mas}`;
  }

  // htmlGrado(g, af): tarjeta desplegable de un grado g con su afinidad af (%).
  function htmlGrado(g, af) {
    return `
      <li><details class="grado">
        <summary>
          <span class="info">
            <span class="nombre">${esc(g.nombre)}</span>
            <span class="afinidad">${af}% de afinidad · ${esc(D.ramas[g.rama])}</span>
            <span class="mini-barra" aria-hidden="true"><span style="width:${af}%"></span></span>
          </span>
          <span class="ver" aria-hidden="true">Ver</span>
        </summary>
        <div class="grado-cuerpo">
          <p><strong>De qué va:</strong> ${esc(g.deQueVa)}</p>
          <p style="margin-bottom:.25rem"><strong>En qué podrás trabajar:</strong></p>
          <ul class="trabajos">${g.trabajos.map(t => `<li>${esc(t)}</li>`).join('')}</ul>
          <p><strong>Duración:</strong> ${anos(g.anos)} · <strong>Bachillerato recomendado:</strong> ${esc(g.bach)}</p>
          ${htmlSalidas(g.id)}
          <p style="margin:0"><strong>Dónde estudiarlo en Gran Canaria:</strong></p>
          ${htmlCentros(g.unis.map(([u, modalidad]) => ({ nombre: D.universidades[u].nombre, municipio: D.universidades[u].sede, tipo: D.universidades[u].tipo, modalidad })))}
          <div class="chips" style="margin-top:.5rem"><span class="etiqueta">${esc(g.codigo[0])} · ${esc(D.tipos[g.codigo[0]].nombre)}</span><span class="etiqueta">${esc(g.codigo[1])} · ${esc(D.tipos[g.codigo[1]].nombre)}</span></div>
        </div>
      </details></li>`;
  }

  // Ciclos de FP: mismo formato de tarjeta que los grados.
  let estudiosVista = 'uni', fpNivel = 'todos', fpMunicipio = 'todos', fpBusca = '', fpTodos = false;

  // htmlCiclo(c, af): tarjeta desplegable de un ciclo de FP c con su afinidad af (%).
  function htmlCiclo(c, af) {
    const fam = D.familiasFP[c.familia], niv = D.nivelesFP[c.nivel];
    return `
      <li><details class="grado">
        <summary>
          <span class="info">
            <span class="nombre">${esc(c.nombre)}</span>
            <span class="afinidad">${af}% de afinidad · ${esc(niv.nombre)} · ${esc(fam.nombre)}</span>
            <span class="mini-barra" aria-hidden="true"><span style="width:${af}%"></span></span>
          </span>
          <span class="ver" aria-hidden="true">Ver</span>
        </summary>
        <div class="grado-cuerpo">
          <p><strong>Qué aprenderás:</strong> ${esc(c.queHaces)}</p>
          <p><strong>La familia ${esc(fam.nombre)}:</strong> ${esc(fam.deQueVa)}</p>
          <p style="margin-bottom:.25rem"><strong>En qué podrás trabajar:</strong></p>
          <ul class="trabajos">${fam.trabajos.map(t => `<li>${esc(t)}</li>`).join('')}</ul>
          <p><strong>Duración:</strong> ${anos(niv.anos)} · <strong>Para entrar:</strong> ${esc(niv.acceso)}</p>
          ${(() => { const v = D.sueldosFP && D.sueldosFP[c.id]; return htmlSueldo(v && v[0], v ? 'Media de España de quienes terminaron ' + (v[1] === 'c' ? 'este ciclo' : 'un ' + niv.nombre.toLowerCase() + ' de la familia ' + fam.nombre) + ' (promoción 2019-2020, jornada completa).' : ''); })()}
          <p style="margin:0"><strong>Dónde estudiarlo en Gran Canaria (${c.centros.length} ${c.centros.length === 1 ? 'centro' : 'centros'}):</strong></p>
          ${htmlCentros(c.centros.map(([id, modalidad]) => Object.assign({ modalidad }, D.centrosFP[id])))}
          <div class="chips" style="margin-top:.5rem"><span class="etiqueta">${esc(fam.codigo[0])} · ${esc(D.tipos[fam.codigo[0]].nombre)}</span><span class="etiqueta">${esc(fam.codigo[1])} · ${esc(D.tipos[fam.codigo[1]].nombre)}</span></div>
        </div>
      </details></li>`;
  }

  // sinTildes(t): texto en minúsculas y sin tildes, para que «biologia» encuentre «Biología».
  const sinTildes = t => t.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();

  // activarBuscador(alCambiar): espera 300 ms a que se deje de escribir, guarda el texto con
  // alCambiar(texto), repinta y deja el cursor donde estaba.
  function activarBuscador(alCambiar) {
    const $busca = document.getElementById('busca');
    let espera;
    $busca.addEventListener('input', () => {
      clearTimeout(espera);
      espera = setTimeout(() => { alCambiar($busca.value); const pos = $busca.selectionStart; pantallaEstudios(); const b = document.getElementById('busca'); b.focus(); b.setSelectionRange(pos, pos); }, 300);
    });
    document.getElementById('form-busca').addEventListener('submit', ev => ev.preventDefault());
  }

  // htmlBuscador(valor, ayuda): HTML del buscador con su etiqueta accesible.
  function htmlBuscador(valor, ayuda) {
    return `<form class="buscador" role="search" id="form-busca">
          <label for="busca" class="oculto-visual">${ayuda}</label>
          <input id="busca" type="search" placeholder="${ayuda} (p. ej. «hospital», «coches»)" value="${esc(valor)}" autocomplete="off">
        </form>`;
  }

  // pantallaEstudios(): pestañas Universidad / FP; pinta la que esté elegida.
  function pantallaEstudios() {
    const pestanas = `
        <div class="pestanas" role="group" aria-label="Tipo de estudios">
          <button class="pestana" data-vista="uni" aria-pressed="${estudiosVista === 'uni'}">Universidad <span>${D.grados.length} grados</span></button>
          <button class="pestana" data-vista="fp" aria-pressed="${estudiosVista === 'fp'}">Formación Profesional <span>${D.ciclosFP.length} ciclos</span></button>
        </div>`;
    if (estudiosVista === 'fp') estudiosFP(pestanas); else estudiosUni(pestanas);
    $main.querySelectorAll('[data-vista]').forEach(b => b.addEventListener('click', () => { estudiosVista = b.dataset.vista; pantallaEstudios(); focoFiltro('[data-vista="' + estudiosVista + '"]'); }));
  }

  // estudiosUni(pestanas): los 59 grados por afinidad, con buscador y filtros por rama y universidad.
  // Sin filtros enseña los 10 primeros y un botón para verlos todos.
  function estudiosUni(pestanas) {
    const todos = D.grados.map(g => ({ g, af: afinidad(estado.puntos, g.codigo) }))
      .sort((a, b) => b.af - a.af || a.g.nombre.localeCompare(b.g.nombre, 'es'));
    let lista = todos;
    if (gradosRama !== 'todas') lista = lista.filter(x => x.g.rama === gradosRama);
    if (gradosUni !== 'todas') lista = lista.filter(x => x.g.unis.some(([u]) => D.universidades[u].tipo === gradosUni));
    if (gradosBusca.trim()) {
      const q = sinTildes(gradosBusca.trim());
      lista = lista.filter(x => sinTildes(x.g.nombre + ' ' + x.g.deQueVa + ' ' + x.g.trabajos.join(' ')).includes(q));
    }
    const filtrando = gradosRama !== 'todas' || gradosUni !== 'todas' || gradosBusca.trim();
    const visibles = filtrando || gradosTodos ? lista : lista.slice(0, 10);

    const chipsRama = [['todas', 'Todas las ramas'], ...Object.entries(D.ramas)]
      .map(([v, t]) => `<button class="filtro" data-rama="${v}" aria-pressed="${gradosRama === v}">${esc(t)}</button>`).join('');
    const chipsUni = [['todas', 'Pública y privadas'], ['Pública', 'Pública (ULPGC)'], ['Privada', 'Privadas']]
      .map(([v, t]) => `<button class="filtro" data-uni="${v}" aria-pressed="${gradosUni === v}">${esc(t)}</button>`).join('');

    pintar(`
      <section>
        <h1>Qué puedes estudiar en Gran Canaria</h1>
        ${pestanas}
        <p>Los ${todos.length} grados de las cuatro universidades con sede en la isla, ordenados por afinidad con tu perfil. Pulsa uno para ver de qué va y en qué podrás trabajar.</p>
        ${htmlBuscador(gradosBusca, 'Busca un grado o un trabajo')}
        <div class="filtros" role="group" aria-label="Filtrar por rama">${chipsRama}</div>
        <div class="filtros" role="group" aria-label="Filtrar por tipo de universidad" style="margin-top:-.25rem">${chipsUni}</div>
        <p aria-live="polite" style="font-size:.9rem">${filtrando ? lista.length + (lista.length === 1 ? ' grado' : ' grados') : (gradosTodos ? 'Todos los grados' : 'Los 10 que más encajan contigo')}</p>
        ${visibles.length ? `<ul class="lista-grados">${visibles.map(x => htmlGrado(x.g, x.af)).join('')}</ul>` : '<p class="aviso">No hay grados con estos filtros. Prueba con otra búsqueda.</p>'}
        ${!filtrando && !gradosTodos ? `<button class="boton secundario" id="ver-todos" style="margin-top:1rem">Ver los ${todos.length} grados</button>` : ''}
        <p style="font-size:.85rem;margin-top:1.5rem">Fuentes: registro de títulos universitarios oficiales del Gobierno de Canarias (ACCUEE), 2026; sueldos del Ministerio de Ciencia, Innovación y Universidades (base media de cotización, promoción 2019-2020); másteres de la Guía ULPGC 2026-2027 y la ACCUEE. El sueldo es una media orientativa: cada persona y cada empleo son distintos. Confirma en la web de cada universidad que el grado y el máster abren plazas este curso.</p>
      </section>`, 'Estudios');

    activarBuscador(v => { gradosBusca = v; });
    $main.querySelectorAll('[data-rama]').forEach(b => b.addEventListener('click', () => { gradosRama = b.dataset.rama; pantallaEstudios(); focoFiltro('[data-rama="' + gradosRama + '"]'); }));
    $main.querySelectorAll('[data-uni]').forEach(b => b.addEventListener('click', () => { gradosUni = b.dataset.uni; pantallaEstudios(); focoFiltro('[data-uni="' + gradosUni + '"]'); }));
    const vt = document.getElementById('ver-todos');
    if (vt) vt.addEventListener('click', () => { gradosTodos = true; pantallaEstudios(); });
  }

  // estudiosFP(pestanas): los ciclos de FP por afinidad de su familia, con filtros por nivel y municipio.
  function estudiosFP(pestanas) {
    const afCiclo = c => afinidad(estado.puntos, D.familiasFP[c.familia].codigo);
    const orden = { CFGB: 0, CFGM: 1, CFGS: 2 };
    const todos = D.ciclosFP.map(c => ({ c, af: afCiclo(c) }))
      .sort((a, b) => b.af - a.af || orden[a.c.nivel] - orden[b.c.nivel] || a.c.nombre.localeCompare(b.c.nombre, 'es'));
    const municipios = [...new Set(Object.values(D.centrosFP).map(c => c.municipio))].sort((a, b) => a.localeCompare(b, 'es'));
    let lista = todos;
    if (fpNivel !== 'todos') lista = lista.filter(x => x.c.nivel === fpNivel);
    if (fpMunicipio !== 'todos') lista = lista.filter(x => x.c.centros.some(([id]) => D.centrosFP[id].municipio === fpMunicipio));
    if (fpBusca.trim()) {
      const q = sinTildes(fpBusca.trim());
      lista = lista.filter(x => { const f = D.familiasFP[x.c.familia]; return sinTildes([x.c.nombre, x.c.queHaces, f.nombre, f.deQueVa, ...f.trabajos].join(' ')).includes(q); });
    }
    const filtrando = fpNivel !== 'todos' || fpMunicipio !== 'todos' || fpBusca.trim();
    const visibles = filtrando || fpTodos ? lista : lista.slice(0, 10);
    const n = { CFGB: 0, CFGM: 0, CFGS: 0 }; D.ciclosFP.forEach(c => n[c.nivel]++);

    const chipsNivel = [['todos', 'Todos los niveles'], ...Object.entries(D.nivelesFP).map(([k, v]) => [k, v.nombre + ' (' + n[k] + ')'])]
      .map(([v, t]) => `<button class="filtro" data-nivel="${v}" aria-pressed="${fpNivel === v}">${esc(t)}</button>`).join('');

    pintar(`
      <section>
        <h1>Qué puedes estudiar en Gran Canaria</h1>
        ${pestanas}
        <p>Los ${todos.length} ciclos de Formación Profesional que se ofrecen en la isla el curso 2026-2027, ordenados por afinidad con tu perfil. Pulsa uno para ver qué aprenderás, en qué podrás trabajar y en qué centros se estudia.</p>
        <details class="niveles-fp"><summary>¿Qué diferencia hay entre básico, medio y superior?</summary>
          <ul>${Object.values(D.nivelesFP).map(v => `<li><strong>${esc(v.nombre)}</strong> (${anos(v.anos)}): ${esc(v.acceso)}</li>`).join('')}</ul>
        </details>
        ${htmlBuscador(fpBusca, 'Busca un ciclo o un trabajo')}
        <div class="filtros" role="group" aria-label="Filtrar por nivel">${chipsNivel}</div>
        <p class="campo-municipio"><label for="municipio">Municipio del centro</label>
          <select id="municipio"><option value="todos">Toda Gran Canaria</option>${municipios.map(m => `<option ${m === fpMunicipio ? 'selected' : ''}>${esc(m)}</option>`).join('')}</select></p>
        <p aria-live="polite" style="font-size:.9rem">${filtrando ? lista.length + (lista.length === 1 ? ' ciclo' : ' ciclos') : (fpTodos ? 'Todos los ciclos' : 'Los 10 que más encajan contigo')}</p>
        ${visibles.length ? `<ul class="lista-grados">${visibles.map(x => htmlCiclo(x.c, x.af)).join('')}</ul>` : '<p class="aviso">No hay ciclos con estos filtros. Prueba con otra búsqueda o con otro municipio.</p>'}
        ${!filtrando && !fpTodos ? `<button class="boton secundario" id="ver-todos" style="margin-top:1rem">Ver los ${todos.length} ciclos</button>` : ''}
        <p style="font-size:.85rem;margin-top:1.5rem">Fuente: planificación de la oferta de FP de Gran Canaria para 2026-2027, Gobierno de Canarias. Incluye los centros públicos y concertados. La afinidad se calcula con la familia profesional de cada ciclo. Sueldos: Ministerio de Educación, FP y Deportes, inserción laboral de la FP (base media de cotización, promoción 2019-2020); son medias orientativas.</p>
      </section>`, 'Estudios');

    activarBuscador(v => { fpBusca = v; });
    $main.querySelectorAll('[data-nivel]').forEach(b => b.addEventListener('click', () => { fpNivel = b.dataset.nivel; pantallaEstudios(); focoFiltro('[data-nivel="' + fpNivel + '"]'); }));
    document.getElementById('municipio').addEventListener('change', ev => { fpMunicipio = ev.target.value; pantallaEstudios(); document.getElementById('municipio').focus(); });
    const vt = document.getElementById('ver-todos');
    if (vt) vt.addEventListener('click', () => { fpTodos = true; pantallaEstudios(); });
  }

  // ---------- 07 Mi camino ----------
  let etapaAbierta = null;

  // planCamino(p, iRuta): prepara los campamentos de la profesión p por el camino iRuta según el
  // curso del alumno. Devuelve { nodos, hecho: % recorrido, siguiente: texto del siguiente paso }.
  function planCamino(p, iRuta) {
    const etapas = etapasDe(p, iRuta);
    const conDuracion = e => Object.assign({ sub: e.opcional ? 'Opcional' : anos(e.duracion) }, e);
    const suma = lista => lista.filter(e => !e.opcional).reduce((t, e) => t + e.duracion, 0);
    const cima = { tipo: 'meta', corto: 'Profesión', sub: p.nombre, nombre: p.nombre, que: p.descripcion, acceso: '', centros: [], duracion: 0 };
    const c = estado.curso;
    let actual, despues, hechos, quedan, siguiente;

    // Tres casos: (1) alumno de ESO: empieza en su curso de ESO;
    // (2) alumno de Bachillerato y el camino pasa por Bachillerato: está en ese campamento;
    // (3) alumno de Bachillerato y el camino es de FP: ya tiene la ESO y puede empezarlo.
    if (!enBachillerato()) {
      actual = { tipo: 'eso', corto: nombreCurso(c), sub: 'Tu etapa actual', nombre: 'Educación Secundaria (ESO)',
        que: c < 4 ? `Estás en ${nombreCurso(c)}. Te quedan ${4 - c + 1} cursos para terminar la ESO y conseguir el título.` : 'Estás en el último curso de la ESO. Al aprobarlo consigues el título de Graduado en ESO.',
        acceso: '—', centros: [], duracion: 4 - c + 1 };
      despues = etapas;
      hechos = c - 1;
      quedan = (4 - c + 1) + suma(etapas);
      siguiente = c < 4 ? `terminar la ESO y después ${etapas[0].nombre}` : etapas[0].nombre;
    } else {
      const b = c - 4;                                   // 1.º o 2.º de Bachillerato
      const iBach = etapas.findIndex(e => e.tipo === 'bach');
      hechos = 4 + b - 1;
      if (iBach >= 0) {
        // El camino ya pasa por Bachillerato: el alumno está en ese campamento
        const bach = etapas[iBach];
        actual = Object.assign({}, bach, { corto: nombreCurso(c), sub: 'Tu etapa actual', duracion: 2 - b + 1,
          que: `Estás en ${nombreCurso(c)}. Para este camino se recomienda el ${bach.nombre}. Si estás en otra modalidad, habla con tu orientador/a: puedes llegar igualmente con la PAU, aunque algunas materias suman más nota.` });
        despues = etapas.slice(iBach + 1);
        quedan = (2 - b + 1) + suma(despues);
        siguiente = b === 1 ? `terminar el Bachillerato y después ${despues[0].nombre}` : despues[0].nombre;
      } else {
        // Camino de FP que empieza tras la ESO: ya tiene la ESO y puede empezarlo
        actual = { tipo: 'bach-actual', corto: nombreCurso(c), sub: 'Tu etapa actual', nombre: 'Bachillerato',
          que: `Estás en ${nombreCurso(c)}. Ya tienes el título de ESO, así que puedes empezar este camino. Si terminas el Bachillerato, también puedes entrar directamente en un ciclo de grado superior.`,
          acceso: '—', centros: [], duracion: 0 };
        despues = etapas;
        quedan = suma(etapas);
        siguiente = etapas[0].nombre;
      }
    }
    const nodos = [actual, ...despues.map(conDuracion), cima];
    return { nodos, hecho: Math.round(hechos / (hechos + quedan) * 100), siguiente };
  }

  // svgMontana(nodos): dibuja la montaña en SVG con un campamento por etapa.
  // Cada campamento es un botón accesible con teclado (role=button, tabindex=0).
  function svgMontana(nodos) {
    const W = 600, H = 620, abajo = 560, arriba = 92, n = nodos.length;
    // Posición de cada campamento: suben en zigzag y el zigzag se estrecha hacia la cima
    const pts = nodos.map((nd, i) => {
      const y = abajo - i * (abajo - arriba) / (n - 1);
      const amp = 20 + 120 * (y - arriba) / (abajo - arriba);
      const x = i === n - 1 ? 300 : 300 + (i % 2 === 0 ? -amp : amp) * (i === 0 ? 0.35 : 1);
      return [x, y];
    });
    // Sendero suave entre campamentos (curva Catmull-Rom convertida a Bézier)
    let d = `M${pts[0][0]},${pts[0][1] + 40} L${pts[0][0]},${pts[0][1]}`;
    for (let i = 0; i < n - 1; i++) {
      const p0 = pts[i - 1] || pts[i], p1 = pts[i], p2 = pts[i + 1], p3 = pts[i + 2] || p2;
      const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
      const c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
      d += ` C${c1[0].toFixed(1)},${c1[1].toFixed(1)} ${c2[0].toFixed(1)},${c2[1].toFixed(1)} ${p2[0]},${p2[1]}`;
    }
    // Etiqueta de cada campamento: a la izquierda o a la derecha del punto según el zigzag,
    // con un ancho calculado por el número de letras y sin salirse del dibujo.
    const etiquetas = nodos.map((nd, i) => {
      const [x, y] = pts[i];
      const izq = i === n - 1 ? false : x < 300 || (i === 0);
      const t1 = nd.corto, t2 = nd.sub || '';
      const ancho = Math.max(t1.length * 13, t2.length * 9.2) + 30;
      let rx = izq ? x - 24 - ancho : x + 24;
      rx = Math.min(Math.max(rx, 6), W - 6 - ancho);   // que no se salga del dibujo
      const actual = i === 0, cima = i === n - 1;
      return `
        <g class="campamento" role="button" tabindex="0" data-i="${i}" aria-label="${esc(nd.nombre)}${t2 && !cima ? ', ' + esc(t2) : ''}. Pulsa para ver información.">
          <rect x="${rx.toFixed(1)}" y="${y - (t2 ? 33 : 22)}" width="${ancho.toFixed(1)}" height="${t2 ? 66 : 44}" rx="14" fill="#1E1B8A" stroke="#fff" stroke-width="2"/>
          <text x="${(rx + ancho / 2).toFixed(1)}" y="${y - (t2 ? 6 : -8)}" text-anchor="middle" fill="#fff" font-weight="700" font-size="21">${esc(t1)}</text>
          ${t2 ? `<text x="${(rx + ancho / 2).toFixed(1)}" y="${y + 21}" text-anchor="middle" fill="#fff" font-size="16">${esc(t2)}</text>` : ''}
          <circle class="nodo" cx="${x}" cy="${y}" r="15" fill="#fff" stroke="${actual ? '#EF4444' : '#1E1B8A'}" stroke-width="${actual ? 5 : 3}"/>
          ${cima ? '' : ''}
        </g>`;
    }).join('');
    const [cx, cy] = pts[n - 1];
    return `
      <svg viewBox="0 0 ${W} ${H}" role="group" aria-labelledby="titulo-montana" font-family="Poppins, system-ui, sans-serif">
        <title id="titulo-montana">Montaña con tu camino de estudios. La misma información está en texto debajo.</title>
        <!-- Montaña: tres caras con tonos de morado, base oscura y sendero (curva d) -->
        <polygon points="0,610 300,50 600,610" fill="#6366F1"/>
        <polygon points="300,50 600,610 380,610 330,420 360,300" fill="#4F46E5"/>
        <polygon points="0,610 300,50 230,250 140,420 160,610" fill="#7C7FF5"/>
        <path d="M0,610 C120,520 200,560 300,600 C400,560 480,520 600,610Z" fill="#3730A3"/>
        <path d="${d}" fill="none" stroke="#C4B5FD" stroke-width="30" stroke-linecap="round" stroke-linejoin="round" opacity=".9"/>
        <path d="${d}" fill="none" stroke="#fff" stroke-width="3" stroke-dasharray="2 12" stroke-linecap="round" opacity=".9"/>
        <g aria-hidden="true">
          <line x1="${cx}" y1="${cy - 12}" x2="${cx}" y2="${cy - 85}" stroke="#1E1B8A" stroke-width="5" stroke-linecap="round"/>
          <path d="M${cx},${cy - 85} h-62 l14,-0 -10,18 10,18 h48 Z" transform="translate(0,0)" fill="#2E2AA8"/>
        </g>
        ${etiquetas}
      </svg>`;
  }

  // pantallaCamino(): la montaña, el panel de la etapa elegida, la versión en texto y el código.
  function pantallaCamino() {
    if (!estado.meta) {
      pintar(`
        <section class="pila" style="max-width:600px">
          <h1>Mi camino</h1>
          <p>Todavía no has elegido una meta. Explora las profesiones y pulsa «Elegir como meta» en la que más te interese: aquí verás el camino de estudios para llegar a ella.</p>
          <a class="boton" href="#profesiones">Explorar profesiones</a>
        </section>`, 'Mi camino');
      return;
    }
    const p = buscarProfesion(estado.meta);
    if (!p.rutas[estado.ruta]) estado.ruta = 0;
    const { nodos, hecho, siguiente } = planCamino(p, estado.ruta);
    if (etapaAbierta !== null && etapaAbierta >= nodos.length) etapaAbierta = null;

    const selector = p.rutas.length > 1 ? `
      <div class="selector-ruta" role="group" aria-label="Elegir camino">
        ${p.rutas.map((r, i) => `<button class="filtro" data-ruta="${i}" aria-pressed="${estado.ruta === i}">Camino ${i + 1}: ${esc(r.nombre.replace('Por ', 'por '))}</button>`).join('')}
      </div>` : '';

    const textoNodos = nodos.map((nd, i) => `
      <li class="${i === 0 ? 'actual' : ''}">${i === 0 ? '🚩 ' : ''}<strong>${esc(i === 0 ? nombreCurso(estado.curso) + ' · ' + nd.nombre : nd.nombre)}</strong>${nd.duracion && i > 0 && i < nodos.length - 1 ? ' · ' + anos(nd.duracion) : ''}${nd.opcional ? ' · opcional' : ''}${i === 0 ? ' · estás aquí' : ''}
        ${i > 0 && i < nodos.length - 1 ? `<br><span style="font-size:.9rem">${esc(nd.que)} Acceso: ${esc(nd.acceso)}</span>${htmlCentros(nd.centros)}` : ''}</li>`).join('');

    pintar(`
      <section class="camino">
        <div class="montana-caja">${svgMontana(nodos)}</div>
        <div class="camino-info pila">
          <p class="tu-meta">Tu meta</p>
          <h1>Camino a ${esc(p.nombre)}</h1>
          <p>Estás en <strong>${nombreCurso(estado.curso)}</strong>. Tu siguiente paso es <strong>${esc(siguiente)}</strong>.</p>
          ${selector}
          <div class="progreso-camino">
            <p style="display:flex;justify-content:space-between;margin:0 0 .35rem"><span>Camino recorrido</span><strong>${hecho}%</strong></p>
            <div class="barra" role="progressbar" aria-label="Camino recorrido" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${hecho}"><span style="width:${hecho}%"></span></div>
          </div>
          <div id="detalle" aria-live="polite">${etapaAbierta !== null ? htmlDetalle(nodos[etapaAbierta]) : '<p style="font-size:.9rem;margin:0">Pulsa en cada campamento de la montaña para ver qué es, cuánto dura y dónde se estudia.</p>'}</div>
          <div class="acciones-ficha no-imprimir">
            <button class="boton blanco" id="imprimir">Imprimir o guardar en PDF</button>
            <a class="boton blanco" href="#profesiones" style="background:transparent;color:#fff">Cambiar de meta</a>
          </div>
          <div class="caja-codigo" style="color:var(--texto);margin:0">
            <p style="margin:0"><strong>Tu código con esta meta:</strong> <span class="codigo-grande" style="font-size:1.5rem;display:inline">${esc(codigoActual())}</span></p>
            <p style="font-size:.85rem;margin:.25rem 0 0">Cambia cada vez que eliges otra meta o camino. Apunta el último.</p>
          </div>
        </div>
        <div class="tarjeta texto-camino">
          <h2 style="font-size:1.2rem">Tu camino en texto</h2>
          <ol>${textoNodos}</ol>
        </div>
      </section>`, 'Mi camino');

    $main.querySelectorAll('.campamento').forEach(g => {
      const abrir = () => {
        etapaAbierta = Number(g.dataset.i);
        document.getElementById('detalle').innerHTML = htmlDetalle(nodos[etapaAbierta]);
      };
      g.addEventListener('click', abrir);
      g.addEventListener('keydown', ev => { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); abrir(); } });
    });
    $main.querySelectorAll('[data-ruta]').forEach(b => b.addEventListener('click', () => {
      estado.ruta = Number(b.dataset.ruta); etapaAbierta = null; guardar(); pantallaCamino();
      focoFiltro('[data-ruta="' + estado.ruta + '"]');
    }));
    document.getElementById('imprimir').addEventListener('click', () => window.print());
  }

  // htmlDetalle(nd): panel con qué es, cuánto dura, requisitos y centros de una etapa nd.
  function htmlDetalle(nd) {
    if (nd.tipo === 'meta') return `<div class="detalle-etapa"><h3>🏔️ ${esc(nd.nombre)}</h3><p style="margin:0">${esc(nd.que)}</p></div>`;
    return `<div class="detalle-etapa">
      <h3>${esc(nd.nombre)}</h3>
      <p>${esc(nd.que)}</p>
      ${nd.duracion ? `<p><strong>Duración:</strong> ${anos(nd.duracion)}${nd.opcional ? ' (opcional)' : ''}</p>` : ''}
      ${nd.acceso && nd.acceso !== '—' ? `<p><strong>Para entrar:</strong> ${esc(nd.acceso)}</p>` : ''}
      ${nd.centros.length ? `<p style="margin:0"><strong>Dónde estudiarlo:</strong></p>${htmlCentros(nd.centros)}` : ''}
    </div>`;
  }

  /* =========================================================
     5. Salir y borrar
     ========================================================= */
  const $dialogo = document.getElementById('dialogo-salir');
  // abrirSalir(): abre el aviso «¿Salir y borrar?» recordando el código antes de borrar.
  function abrirSalir() {
    const cod = codigoActual();
    document.getElementById('salir-codigo').textContent = cod ? 'Tu código es ' + cod + '. Apúntalo antes de salir.' : '';
    if ($dialogo.showModal) $dialogo.showModal();
    else if (confirm('¿Salir y borrar tus datos?')) { borrarTodo(); ir(''); }
  }
  $dialogo.addEventListener('close', () => {
    if ($dialogo.returnValue === 'si') { borrarTodo(); toast('Datos borrados'); ir(''); }
  });

  /* =========================================================
     6. Rutas
     ========================================================= */
  // router(): mira la dirección (#perfil, #camino...) y pinta esa pantalla.
  // Se ejecuta al cargar y cada vez que cambia la dirección.
  function router() {
    // Rutas: #inicio, #test, #completado, #perfil, #profesiones, #profesion-<id>, #camino
    const hash = location.hash.replace(/^#\/?/, '');
    const ruta = hash.startsWith('profesion-') ? 'profesion' : (hash === 'inicio' ? '' : hash);
    const idProfesion = ruta === 'profesion' ? hash.slice('profesion-'.length) : null;
    const testHecho = !!estado.puntos;

    // Sin test terminado solo se puede ir al inicio o al test (protege las demás pantallas)
    if (!testHecho && !['', 'test'].includes(ruta)) return ir(estado.curso ? 'test' : '');
    $nav.hidden = !testHecho || ruta === 'test' || ruta === '' || ruta === 'completado';
    $nav.querySelectorAll('a[data-ruta]').forEach(a => {
      const activa = a.dataset.ruta === ruta || (ruta === 'profesion' && a.dataset.ruta === 'profesiones');
      if (activa) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
    });

    switch (ruta) {
      case 'test': return testHecho ? ir('perfil') : pantallaTest();
      case 'completado': return pantallaCompletado();
      case 'perfil': return pantallaPerfil();
      case 'profesiones': return pantallaProfesiones();
      case 'profesion': return pantallaProfesion(idProfesion);
      case 'camino': return pantallaCamino();
      case 'estudios': return pantallaEstudios();
      default: return pantallaInicio();
    }
  }

  // Enlace "Saltar al contenido" sin cambiar de pantalla
  document.querySelector('.saltar').addEventListener('click', ev => { ev.preventDefault(); $main.focus(); });

  window.addEventListener('hashchange', router);
  router();

  // Para las pruebas automáticas
  window.NORTH.app = { calcularPuntos, tiposPrincipales, afinidad, codigoActual, get estado() { return estado; } };
})();
