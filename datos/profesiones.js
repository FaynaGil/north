/* NORTH · Catálogo de profesiones y caminos (Gran Canaria, curso 2026-2027)
   Regla del catálogo: solo entran profesiones con al menos un camino completo
   que se pueda estudiar en Gran Canaria. 15 profesiones: 2 por tipo de interés y 3 más de salud
   para recoger la oferta universitaria de la isla.

   Cada profesión tiene:
   - codigo: dos letras RIASEC (la 1.ª cuenta el doble en la afinidad)
   - rutas: uno o dos caminos. Cada camino es una lista de etapas que
     empiezan DESPUÉS de la ESO. La ESO y la profesión las añade la app.
   - confirmar: true en un centro = falta comprobarlo en la planificación
   - Los centros de los ciclos de FP se toman de ciclos_fp.js (oferta oficial 2026-2027)
     oficial de FP 2026-2027 del Gobierno de Canarias.

   Orden de los caminos: primero universidad, después FP.
   Universidades con sede en Gran Canaria: ULPGC (pública), Universidad
   Fernando Pessoa-Canarias, Universidad del Atlántico Medio y Universidad
   de las Hespérides (online), todas privadas. Comprobado en el mapa de
   títulos oficiales de la ACCUEE (Gobierno de Canarias).

   Fuentes: Guía ULPGC 2025-26; planificación previa de ciclos de FP de
   Gran Canaria 2026-2027 (Gobierno de Canarias). */
window.NORTH = window.NORTH || {};

NORTH.etapas = {
  bach_ciencias: {
    tipo: 'bach', nombre: 'Bachillerato de Ciencias y Tecnología', corto: 'Bachillerato',
    duracion: 2, via: 'Bachillerato',
    que: 'Dos cursos después de 4.º de ESO. La modalidad de Ciencias prepara para estudios de salud, ciencias e ingeniería.',
    acceso: 'Título de ESO.',
    centros: [{ nombre: 'Institutos de Gran Canaria con Bachillerato de Ciencias', municipio: 'Toda la isla' }]
  },
  bach_sociales: {
    tipo: 'bach', nombre: 'Bachillerato de Humanidades y Ciencias Sociales', corto: 'Bachillerato',
    duracion: 2, via: 'Bachillerato',
    que: 'Dos cursos después de 4.º de ESO. Prepara para estudios de derecho, educación, economía o turismo.',
    acceso: 'Título de ESO.',
    centros: [{ nombre: 'Institutos de Gran Canaria con Bachillerato de Humanidades y Ciencias Sociales', municipio: 'Toda la isla' }]
  },
  bach_artes: {
    tipo: 'bach', nombre: 'Bachillerato de Artes', corto: 'Bachillerato',
    duracion: 2, via: 'Bachillerato',
    que: 'Dos cursos después de 4.º de ESO, con materias de dibujo, diseño y cultura audiovisual.',
    acceso: 'Título de ESO.',
    centros: [{ nombre: 'Institutos y escuelas de arte de Gran Canaria con Bachillerato de Artes', municipio: 'Toda la isla' }]
  },
  bach_cualquiera: {
    tipo: 'bach', nombre: 'Bachillerato (cualquier modalidad)', corto: 'Bachillerato',
    duracion: 2, via: 'Bachillerato',
    que: 'Dos cursos después de 4.º de ESO. Para este camino sirve cualquier modalidad.',
    acceso: 'Título de ESO.',
    centros: [{ nombre: 'Cualquier instituto de Gran Canaria con Bachillerato', municipio: 'Toda la isla' }]
  },
  pau: {
    tipo: 'prueba', nombre: 'Prueba de acceso a la universidad (PAU)', corto: 'PAU',
    duracion: 0, via: 'Universidad',
    que: 'Examen al terminar el Bachillerato. Tu nota de acceso decide en qué grados puedes entrar.',
    acceso: 'Título de Bachiller.',
    centros: [{ nombre: 'Organizada por la ULPGC', municipio: 'Varias sedes en la isla' }]
  }
};

NORTH.profesiones = [
  /* ---------- R · Hacer ---------- */
  {
    id: 'cocinero', nombre: 'Cocinero/a', icono: '🍳', codigo: 'RA',
    descripcion: 'Prepara platos en restaurantes, hoteles o comedores. Organiza la cocina, cuida la calidad de los alimentos y crea recetas nuevas.',
    dondeTrabaja: 'Restaurantes, hoteles (muy importantes en Gran Canaria por el turismo), catering y comedores.',
    rutas: [
      { nombre: 'Por Formación Profesional', etapas: [
        { tipo: 'cfgm', nombre: 'CFGM Cocina y Gastronomía', corto: 'Grado medio', duracion: 2, via: 'FP',
          que: 'Aprendes técnicas de cocina, elaboración de platos, seguridad e higiene de los alimentos.',
          acceso: 'Título de ESO (o prueba de acceso).',
          centros: [] /* centros reales en ciclos_fp.js */ },
        { tipo: 'cfgs', nombre: 'CFGS Dirección de Cocina', corto: 'Grado superior', duracion: 2, via: 'FP', opcional: true,
          que: 'Opcional. Aprendes a dirigir una cocina: menús, equipos, costes y producción.',
          acceso: 'Título de Técnico (grado medio) o Bachillerato.',
          centros: [] /* centros reales en ciclos_fp.js */ }
      ]}
    ]
  },
  {
    id: 'mecanico', nombre: 'Mecánico/a de vehículos', icono: '🔧', codigo: 'RC',
    descripcion: 'Revisa, repara y mantiene coches y otros vehículos, cada vez más eléctricos e híbridos. Busca la avería y la soluciona siguiendo un procedimiento.',
    dondeTrabaja: 'Talleres, concesionarios, empresas de transporte y flotas de vehículos.',
    rutas: [
      { nombre: 'Por Formación Profesional', etapas: [
        { tipo: 'cfgm', nombre: 'CFGM Electromecánica de Vehículos Automóviles', corto: 'Grado medio', duracion: 2, via: 'FP',
          que: 'Aprendes a diagnosticar y reparar motores, sistemas eléctricos, frenos y suspensión.',
          acceso: 'Título de ESO (o prueba de acceso).',
          centros: [] /* centros reales en ciclos_fp.js */ },
        { tipo: 'cfgs', nombre: 'CFGS Automoción', corto: 'Grado superior', duracion: 2, via: 'FP', opcional: true,
          que: 'Opcional. Te especializas en diagnóstico avanzado y en organizar el trabajo de un taller.',
          acceso: 'Título de Técnico (grado medio) o Bachillerato.',
          centros: [] /* centros reales en ciclos_fp.js */ }
      ]}
    ]
  },

  /* ---------- I · Descubrir ---------- */
  {
    id: 'biologo-marino', nombre: 'Biólogo/a marino/a', icono: '🐬', codigo: 'IR',
    descripcion: 'Estudia el mar y los seres vivos que lo habitan. Toma muestras, hace experimentos y ayuda a proteger las costas y los océanos.',
    dondeTrabaja: 'Centros de investigación, acuarios, empresas de medio ambiente, puertos y administraciones.',
    rutas: [
      { nombre: 'Por la universidad', etapas: [
        'bach_ciencias', 'pau',
        { tipo: 'grado', nombre: 'Grado en Ciencias del Mar', corto: 'Universidad', duracion: 4, via: 'Universidad',
          que: 'Estudias biología, química, física y geología del océano, con prácticas en el mar.',
          acceso: 'Bachillerato y PAU.',
          centros: [{ nombre: 'Universidad de Las Palmas de Gran Canaria (ULPGC) · Facultad de Ciencias del Mar (campus de Tafira)', municipio: 'Las Palmas de Gran Canaria', tipo: 'Pública', modalidad: 'Presencial' }] }
      ]}
    ]
  },
  {
    id: 'desarrollador-web', nombre: 'Desarrollador/a web', icono: '💻', codigo: 'IC',
    descripcion: 'Programa páginas y aplicaciones web. Resuelve problemas con código, prueba que todo funcione y lo mejora poco a poco.',
    dondeTrabaja: 'Empresas de tecnología, agencias digitales, cualquier empresa con web propia o por su cuenta.',
    rutas: [
      { nombre: 'Por la universidad', etapas: [
        'bach_ciencias', 'pau',
        { tipo: 'grado', nombre: 'Grado en Ingeniería Informática', corto: 'Universidad', duracion: 4, via: 'Universidad',
          que: 'Estudias programación, matemáticas, redes y sistemas informáticos.',
          acceso: 'Bachillerato y PAU.',
          centros: [{ nombre: 'Universidad de Las Palmas de Gran Canaria (ULPGC) · Escuela de Ingeniería Informática (campus de Tafira)', municipio: 'Las Palmas de Gran Canaria', tipo: 'Pública', modalidad: 'Presencial' }] }
      ]},
      { nombre: 'Por Formación Profesional', etapas: [
        'bach_cualquiera',
        { tipo: 'cfgs', nombre: 'CFGS Desarrollo de Aplicaciones Web', corto: 'Grado superior', duracion: 2, via: 'FP',
          que: 'Aprendes a programar webs: HTML, CSS, JavaScript, bases de datos y servidores.',
          acceso: 'Bachillerato o título de Técnico (grado medio).',
          centros: [] /* centros reales en ciclos_fp.js */ }
      ]}
    ]
  },

  /* ---------- A · Crear ---------- */
  {
    id: 'animador-3d', nombre: 'Animador/a 3D y de videojuegos', icono: '🎮', codigo: 'AI',
    descripcion: 'Crea personajes, escenarios y animaciones en 3D para videojuegos, películas o publicidad.',
    dondeTrabaja: 'Estudios de animación y de videojuegos, productoras y agencias de publicidad.',
    rutas: [
      { nombre: 'Por la universidad', etapas: [
        'bach_cualquiera', 'pau',
        { tipo: 'grado', nombre: 'Grado en Creación Digital, Animación y Desarrollo de Videojuegos', corto: 'Universidad', duracion: 4, via: 'Universidad',
          que: 'Estudias animación, arte digital, diseño y programación de videojuegos.',
          acceso: 'Bachillerato y PAU.',
          centros: [{ nombre: 'Universidad del Atlántico Medio (UNIDAM)', municipio: 'Tafira Baja, Las Palmas de Gran Canaria', tipo: 'Privada', modalidad: 'Presencial' }] }
      ]},
      { nombre: 'Por Formación Profesional', etapas: [
        'bach_artes',
        { tipo: 'cfgs', nombre: 'CFGS Animaciones 3D, Juegos y Entornos Interactivos', corto: 'Grado superior', duracion: 2, via: 'FP',
          que: 'Aprendes modelado y animación 3D, desarrollo de videojuegos y entornos interactivos.',
          acceso: 'Bachillerato (cualquier modalidad) o título de Técnico.',
          centros: [] /* centros reales en ciclos_fp.js */ }
      ]}
    ]
  },
  {
    id: 'arquitecto', nombre: 'Arquitecto/a', icono: '🏛️', codigo: 'AI',
    descripcion: 'Diseña edificios y espacios: viviendas, colegios, plazas. Une creatividad, cálculo y cuidado del entorno.',
    dondeTrabaja: 'Estudios de arquitectura, constructoras, ayuntamientos o por su cuenta.',
    rutas: [
      { nombre: 'Por la universidad', etapas: [
        'bach_ciencias', 'pau',
        { tipo: 'grado', nombre: 'Grado en Arquitectura', corto: 'Universidad', duracion: 5, via: 'Universidad',
          que: 'Estudias dibujo, proyectos, construcción, estructuras y urbanismo.',
          acceso: 'Bachillerato y PAU.',
          centros: [{ nombre: 'Universidad de Las Palmas de Gran Canaria (ULPGC) · Escuela de Arquitectura (campus de Tafira)', municipio: 'Las Palmas de Gran Canaria', tipo: 'Pública', modalidad: 'Presencial' }] },
        { tipo: 'master', nombre: 'Máster en Arquitectura (habilitante)', corto: 'Máster', duracion: 1, via: 'Universidad',
          que: 'Necesario para poder firmar proyectos como arquitecto/a.',
          acceso: 'Grado en Arquitectura.',
          centros: [{ nombre: 'ULPGC · Escuela de Arquitectura', municipio: 'Las Palmas de Gran Canaria', confirmar: true }] }
      ]}
    ]
  },

  /* ---------- S · Ayudar ---------- */
  {
    id: 'enfermero', nombre: 'Enfermero/a', icono: '🩺', codigo: 'SI',
    descripcion: 'Cuida a las personas enfermas, les da su tratamiento y les explica cómo cuidarse. Trabaja en equipo con médicos y otros sanitarios.',
    dondeTrabaja: 'Hospitales, centros de salud, residencias, colegios y servicios de urgencias.',
    rutas: [
      { nombre: 'Por la universidad', etapas: [
        'bach_ciencias', 'pau',
        { tipo: 'grado', nombre: 'Grado en Enfermería', corto: 'Universidad', duracion: 4, via: 'Universidad',
          que: 'Estudias cuidados de salud, anatomía y farmacología, con muchas prácticas en hospitales.',
          acceso: 'Bachillerato y PAU (o CFGS de Sanidad).',
          centros: [{ nombre: 'Universidad de Las Palmas de Gran Canaria (ULPGC) · Facultad de Ciencias de la Salud', municipio: 'Las Palmas de Gran Canaria', tipo: 'Pública', modalidad: 'Presencial' },
                    { nombre: 'Universidad Fernando Pessoa-Canarias (UFP-C)', municipio: 'Santa María de Guía y Las Palmas de Gran Canaria', tipo: 'Privada', modalidad: 'Presencial' },
                    { nombre: 'Universidad del Atlántico Medio (UNIDAM)', municipio: 'Tafira Baja, Las Palmas de Gran Canaria', tipo: 'Privada', modalidad: 'Presencial' }] }
      ]},
      { nombre: 'Por Formación Profesional', etapas: [
        { tipo: 'cfgm', nombre: 'CFGM Cuidados Auxiliares de Enfermería', corto: 'Grado medio', duracion: 2, via: 'FP',
          que: 'Aprendes a ayudar en el cuidado de pacientes. Ya puedes trabajar como técnico/a.',
          acceso: 'Título de ESO (o prueba de acceso).',
          centros: [] /* centros reales en ciclos_fp.js */ },
        { tipo: 'cfgs', nombre: 'CFGS Laboratorio Clínico y Biomédico', corto: 'Grado superior', duracion: 2, via: 'FP',
          que: 'Un ciclo superior de Sanidad. Con su nota puedes entrar en el grado de Enfermería.',
          acceso: 'Título de Técnico (grado medio) o Bachillerato.',
          centros: [] /* centros reales en ciclos_fp.js */ },
        { tipo: 'grado', nombre: 'Grado en Enfermería', corto: 'Universidad', duracion: 4, via: 'Universidad',
          que: 'Entras con la nota del ciclo superior (puedes subirla en la PAU).',
          acceso: 'CFGS de la familia de Sanidad.',
          centros: [{ nombre: 'Universidad de Las Palmas de Gran Canaria (ULPGC)', municipio: 'Las Palmas de Gran Canaria', tipo: 'Pública', modalidad: 'Presencial' },
                    { nombre: 'Universidad Fernando Pessoa-Canarias (UFP-C)', municipio: 'Santa María de Guía y Las Palmas de Gran Canaria', tipo: 'Privada', modalidad: 'Presencial' },
                    { nombre: 'Universidad del Atlántico Medio (UNIDAM)', municipio: 'Tafira Baja, Las Palmas de Gran Canaria', tipo: 'Privada', modalidad: 'Presencial' }] }
      ]}
    ]
  },
  {
    id: 'maestro-primaria', nombre: 'Maestro/a de Primaria', icono: '🍎', codigo: 'SA',
    descripcion: 'Enseña a niños y niñas de 6 a 12 años. Prepara clases, acompaña a cada alumno y trabaja con las familias.',
    dondeTrabaja: 'Colegios públicos (tras aprobar oposiciones), concertados y privados.',
    rutas: [
      { nombre: 'Por la universidad', etapas: [
        'bach_sociales', 'pau',
        { tipo: 'grado', nombre: 'Grado en Educación Primaria', corto: 'Universidad', duracion: 4, via: 'Universidad',
          que: 'Estudias cómo aprenden los niños, didáctica de cada materia y haces prácticas en colegios.',
          acceso: 'Bachillerato y PAU.',
          centros: [{ nombre: 'Universidad de Las Palmas de Gran Canaria (ULPGC) · Facultad de Ciencias de la Educación', municipio: 'Las Palmas de Gran Canaria', tipo: 'Pública', modalidad: 'Presencial y online' },
                    { nombre: 'Universidad del Atlántico Medio (UNIDAM) · Maestro en Educación Primaria', municipio: 'Tafira Baja, Las Palmas de Gran Canaria', tipo: 'Privada', modalidad: 'Online' }] }
      ]}
    ]
  },

  /* ---------- E · Liderar ---------- */
  {
    id: 'abogado', nombre: 'Abogado/a', icono: '⚖️', codigo: 'ES',
    descripcion: 'Defiende los derechos de las personas y empresas, las aconseja sobre leyes y las representa en los juicios.',
    dondeTrabaja: 'Despachos de abogados, empresas, administraciones u ONG.',
    rutas: [
      { nombre: 'Por la universidad', etapas: [
        'bach_sociales', 'pau',
        { tipo: 'grado', nombre: 'Grado en Derecho', corto: 'Universidad', duracion: 4, via: 'Universidad',
          que: 'Estudias las leyes: derecho civil, penal, laboral, constitucional...',
          acceso: 'Bachillerato y PAU.',
          centros: [{ nombre: 'Universidad de Las Palmas de Gran Canaria (ULPGC) · Facultad de Ciencias Jurídicas', municipio: 'Las Palmas de Gran Canaria', tipo: 'Pública', modalidad: 'Presencial' },
                    { nombre: 'Universidad del Atlántico Medio (UNIDAM)', municipio: 'Tafira Baja, Las Palmas de Gran Canaria', tipo: 'Privada', modalidad: 'Online (doble grado con ADE presencial)' },
                    { nombre: 'Universidad de las Hespérides', municipio: 'Las Palmas de Gran Canaria (sede)', tipo: 'Privada', modalidad: 'Online' }] },
        { tipo: 'master', nombre: 'Máster de Acceso a la Abogacía', corto: 'Máster', duracion: 1.5, via: 'Universidad',
          que: 'Obligatorio para ejercer. Al terminarlo se hace un examen estatal.',
          acceso: 'Grado en Derecho.',
          centros: [{ nombre: 'Universidad de Las Palmas de Gran Canaria (ULPGC) · Máster en Abogacía y Procura', municipio: 'Las Palmas de Gran Canaria', tipo: 'Pública', modalidad: 'Presencial' },
                    { nombre: 'Universidad del Atlántico Medio (UNIDAM)', municipio: 'Tafira Baja, Las Palmas de Gran Canaria', tipo: 'Privada' },
                    { nombre: 'Universidad de las Hespérides', municipio: 'Las Palmas de Gran Canaria (sede)', tipo: 'Privada', modalidad: 'Online' }] }
      ]}
    ]
  },
  {
    id: 'tecnico-turismo', nombre: 'Técnico/a en turismo', icono: '🧭', codigo: 'ES',
    descripcion: 'Organiza viajes, atiende a turistas, diseña rutas y promociona destinos como Gran Canaria.',
    dondeTrabaja: 'Hoteles, agencias de viajes, oficinas de turismo, aeropuertos y empresas de actividades.',
    rutas: [
      { nombre: 'Por la universidad', etapas: [
        'bach_sociales', 'pau',
        { tipo: 'grado', nombre: 'Grado en Turismo', corto: 'Universidad', duracion: 4, via: 'Universidad',
          que: 'Estudias gestión de empresas turísticas, idiomas, marketing y patrimonio.',
          acceso: 'Bachillerato y PAU.',
          centros: [{ nombre: 'Universidad de Las Palmas de Gran Canaria (ULPGC) · Facultad de Economía, Empresa y Turismo (campus de Tafira)', municipio: 'Las Palmas de Gran Canaria', tipo: 'Pública', modalidad: 'Presencial' }] }
      ]},
      { nombre: 'Por Formación Profesional', etapas: [
        'bach_cualquiera',
        { tipo: 'cfgs', nombre: 'CFGS Guía, Información y Asistencias Turísticas', corto: 'Grado superior', duracion: 2, via: 'FP',
          que: 'Aprendes a guiar grupos, informar a visitantes y organizar servicios turísticos.',
          acceso: 'Bachillerato o título de Técnico (grado medio).',
          centros: [] /* centros reales en ciclos_fp.js */ }
      ]}
    ]
  },

  /* ---------- C · Organizar ---------- */
  {
    id: 'administrativo', nombre: 'Administrativo/a', icono: '🗂️', codigo: 'CE',
    descripcion: 'Lleva la gestión de una empresa u oficina: documentos, facturas, cuentas y atención a clientes.',
    dondeTrabaja: 'Empresas de cualquier sector, gestorías, bancos y administraciones públicas.',
    rutas: [
      { nombre: 'Por la universidad', etapas: [
        'bach_sociales', 'pau',
        { tipo: 'grado', nombre: 'Grado en Administración y Dirección de Empresas (ADE)', corto: 'Universidad', duracion: 4, via: 'Universidad',
          que: 'Estudias contabilidad, finanzas, gestión y organización de empresas. Lleva a puestos de gestión y administración.',
          acceso: 'Bachillerato y PAU.',
          centros: [{ nombre: 'Universidad de Las Palmas de Gran Canaria (ULPGC)', municipio: 'Las Palmas de Gran Canaria', tipo: 'Pública', modalidad: 'Presencial' },
                    { nombre: 'Universidad del Atlántico Medio (UNIDAM)', municipio: 'Tafira Baja, Las Palmas de Gran Canaria', tipo: 'Privada', modalidad: 'Online (dobles grados presenciales)' },
                    { nombre: 'Universidad de las Hespérides', municipio: 'Las Palmas de Gran Canaria (sede)', tipo: 'Privada', modalidad: 'Online' }] }
      ]},
      { nombre: 'Por Formación Profesional', etapas: [
        { tipo: 'cfgm', nombre: 'CFGM Gestión Administrativa', corto: 'Grado medio', duracion: 2, via: 'FP',
          que: 'Aprendes a gestionar documentos, facturas, nóminas y contabilidad básica.',
          acceso: 'Título de ESO (o prueba de acceso).',
          centros: [] /* centros reales en ciclos_fp.js */ },
        { tipo: 'cfgs', nombre: 'CFGS Administración y Finanzas', corto: 'Grado superior', duracion: 2, via: 'FP', opcional: true,
          que: 'Opcional. Te especializas en finanzas, contabilidad y recursos humanos.',
          acceso: 'Título de Técnico (grado medio) o Bachillerato.',
          centros: [] /* centros reales en ciclos_fp.js */ }
      ]}
    ]
  },
  {
    id: 'tecnico-laboratorio', nombre: 'Técnico/a de laboratorio clínico', icono: '🧪', codigo: 'CI',
    descripcion: 'Analiza muestras (sangre, orina...) con mucha precisión siguiendo protocolos. Sus resultados ayudan a los médicos a diagnosticar.',
    dondeTrabaja: 'Laboratorios de hospitales y centros de salud, laboratorios privados y de investigación.',
    rutas: [
      { nombre: 'Por Bachillerato', etapas: [
        'bach_ciencias',
        { tipo: 'cfgs', nombre: 'CFGS Laboratorio Clínico y Biomédico', corto: 'Grado superior', duracion: 2, via: 'FP',
          que: 'Aprendes técnicas de análisis clínicos, microbiología, hematología y control de calidad.',
          acceso: 'Bachillerato o título de Técnico (grado medio).',
          centros: [] /* centros reales en ciclos_fp.js */ }
      ]},
      { nombre: 'Por Formación Profesional', etapas: [
        { tipo: 'cfgm', nombre: 'CFGM Cuidados Auxiliares de Enfermería', corto: 'Grado medio', duracion: 2, via: 'FP',
          que: 'Un primer ciclo de Sanidad que te permite pasar después al grado superior.',
          acceso: 'Título de ESO (o prueba de acceso).',
          centros: [] /* centros reales en ciclos_fp.js */ },
        { tipo: 'cfgs', nombre: 'CFGS Laboratorio Clínico y Biomédico', corto: 'Grado superior', duracion: 2, via: 'FP',
          que: 'Aprendes técnicas de análisis clínicos, microbiología, hematología y control de calidad.',
          acceso: 'Título de Técnico (grado medio) o Bachillerato.',
          centros: [] /* centros reales en ciclos_fp.js */ }
      ]}
    ]
  },
  /* ---------- Añadidas tras revisar la oferta completa de las universidades de Gran Canaria ----------
     Van al final de la lista para no cambiar los códigos de recuperación ya generados. */
  {
    id: 'psicologo', nombre: 'Psicólogo/a', icono: '🧠', codigo: 'SI',
    descripcion: 'Ayuda a las personas a entender y mejorar cómo piensan, sienten y se comportan. Escucha, evalúa y acompaña en momentos difíciles.',
    dondeTrabaja: 'Centros de salud y hospitales, colegios e institutos, empresas, servicios sociales o consulta propia. Para la psicología sanitaria hace falta además un máster.',
    rutas: [
      { nombre: 'Por la universidad', etapas: [
        'bach_ciencias', 'pau',
        { tipo: 'grado', nombre: 'Grado en Psicología', corto: 'Universidad', duracion: 4, via: 'Universidad',
          que: 'Estudias cómo funcionan la mente y el comportamiento, evaluación psicológica y prácticas con personas.',
          acceso: 'Bachillerato (Ciencias o Humanidades y Ciencias Sociales) y PAU.',
          centros: [{ nombre: 'Universidad de Las Palmas de Gran Canaria (ULPGC)', municipio: 'Las Palmas de Gran Canaria', tipo: 'Pública', modalidad: 'Presencial (nuevo en 2026-2027)' },
                    { nombre: 'Universidad Fernando Pessoa-Canarias (UFP-C)', municipio: 'Santa María de Guía y Las Palmas de Gran Canaria', tipo: 'Privada', modalidad: 'Presencial' },
                    { nombre: 'Universidad del Atlántico Medio (UNIDAM)', municipio: 'Tafira Baja, Las Palmas de Gran Canaria', tipo: 'Privada', modalidad: 'Presencial y online' }] }
      ]}
    ]
  },
  {
    id: 'fisioterapeuta', nombre: 'Fisioterapeuta', icono: '💪', codigo: 'SR',
    descripcion: 'Ayuda a recuperar el movimiento después de una lesión o enfermedad con ejercicios, masajes y técnicas manuales.',
    dondeTrabaja: 'Hospitales, centros de salud, clínicas, clubes deportivos, residencias o consulta propia.',
    rutas: [
      { nombre: 'Por la universidad', etapas: [
        'bach_ciencias', 'pau',
        { tipo: 'grado', nombre: 'Grado en Fisioterapia', corto: 'Universidad', duracion: 4, via: 'Universidad',
          que: 'Estudias anatomía, el movimiento del cuerpo y técnicas de tratamiento, con muchas prácticas.',
          acceso: 'Bachillerato y PAU.',
          centros: [{ nombre: 'Universidad de Las Palmas de Gran Canaria (ULPGC)', municipio: 'Las Palmas de Gran Canaria', tipo: 'Pública', modalidad: 'Presencial' },
                    { nombre: 'Universidad Fernando Pessoa-Canarias (UFP-C)', municipio: 'Santa María de Guía y Las Palmas de Gran Canaria', tipo: 'Privada', modalidad: 'Presencial' },
                    { nombre: 'Universidad del Atlántico Medio (UNIDAM)', municipio: 'Tafira Baja, Las Palmas de Gran Canaria', tipo: 'Privada', modalidad: 'Presencial' }] }
      ]}
    ]
  },
  {
    id: 'medico', nombre: 'Médico/a', icono: '⚕️', codigo: 'IS',
    descripcion: 'Investiga qué le pasa a una persona enferma, hace el diagnóstico y decide el tratamiento. Une ciencia y cuidado de las personas.',
    dondeTrabaja: 'Hospitales, centros de salud, urgencias, investigación o consulta privada.',
    rutas: [
      { nombre: 'Por la universidad', etapas: [
        'bach_ciencias', 'pau',
        { tipo: 'grado', nombre: 'Grado en Medicina', corto: 'Universidad', duracion: 6, via: 'Universidad',
          que: 'Seis cursos de ciencias de la salud, con prácticas en hospitales desde los primeros años. Necesita una nota de acceso muy alta.',
          acceso: 'Bachillerato de Ciencias y PAU.',
          centros: [{ nombre: 'Universidad de Las Palmas de Gran Canaria (ULPGC)', municipio: 'Las Palmas de Gran Canaria', tipo: 'Pública', modalidad: 'Presencial' },
                    { nombre: 'Universidad Fernando Pessoa-Canarias (UFP-C)', municipio: 'Santa María de Guía y Las Palmas de Gran Canaria', tipo: 'Privada', modalidad: 'Presencial' },
                    { nombre: 'Universidad del Atlántico Medio (UNIDAM)', municipio: 'Tafira Baja, Las Palmas de Gran Canaria', tipo: 'Privada', modalidad: 'Presencial' }] },
        { tipo: 'otro', nombre: 'Especialidad médica (MIR)', corto: 'Especialidad', duracion: 4, via: 'Universidad',
          que: 'Tras un examen nacional (MIR), trabajas como residente en un hospital mientras te formas en una especialidad (de 4 a 5 años).',
          acceso: 'Grado en Medicina y examen MIR.',
          centros: [{ nombre: 'Hospitales de Gran Canaria con plazas de residencia', municipio: 'Gran Canaria' }] }
      ]}
    ]
  }
];
