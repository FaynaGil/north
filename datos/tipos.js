/* NORTH · Los seis tipos de interés (modelo RIASEC de Holland)
   nombre: cómo se llama en NORTH · sustantivo/adjetivo: para el nombre del perfil */
window.NORTH = window.NORTH || {};
NORTH.tipos = {
  R: { letra: 'R', nombre: 'Hacer', riasec: 'Realista', sustantivo: 'Manitas', adjetivo: 'práctico/a',
       descripcion: 'Te gusta trabajar con las manos, con herramientas, máquinas, la naturaleza o los animales.',
       fortalezas: ['Habilidad manual', 'Sentido práctico'], motivacion: 'Ver el resultado de tu trabajo' },
  I: { letra: 'I', nombre: 'Descubrir', riasec: 'Investigador', sustantivo: 'Explorador/a', adjetivo: 'curioso/a',
       descripcion: 'Te gusta investigar, resolver problemas y entender cómo funcionan las cosas.',
       fortalezas: ['Curiosidad', 'Pensamiento crítico'], motivacion: 'Aprender cosas nuevas' },
  A: { letra: 'A', nombre: 'Crear', riasec: 'Artístico', sustantivo: 'Artista', adjetivo: 'creativo/a',
       descripcion: 'Te gusta expresarte con imágenes, música, palabras o diseño.',
       fortalezas: ['Creatividad', 'Imaginación'], motivacion: 'Expresarte y crear' },
  S: { letra: 'S', nombre: 'Ayudar', riasec: 'Social', sustantivo: 'Guía', adjetivo: 'empático/a',
       descripcion: 'Te gusta enseñar, cuidar, escuchar y trabajar con personas.',
       fortalezas: ['Empatía', 'Comunicación'], motivacion: 'Apoyar a los demás' },
  E: { letra: 'E', nombre: 'Liderar', riasec: 'Emprendedor', sustantivo: 'Líder', adjetivo: 'decidido/a',
       descripcion: 'Te gusta organizar, convencer y dirigir proyectos o negocios.',
       fortalezas: ['Iniciativa', 'Liderazgo'], motivacion: 'Tener un propósito y lograrlo' },
  C: { letra: 'C', nombre: 'Organizar', riasec: 'Convencional', sustantivo: 'Estratega', adjetivo: 'organizado/a',
       descripcion: 'Te gusta ordenar información, seguir procedimientos y trabajar con datos.',
       fortalezas: ['Orden', 'Precisión'], motivacion: 'Hacer las cosas bien hechas' }
};
NORTH.ordenTipos = ['R', 'I', 'A', 'S', 'E', 'C'];
