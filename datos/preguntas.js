/* NORTH · Afirmaciones del test (Anexo A de la memoria)
   Cada afirmación suma puntos a un tipo de interés del modelo RIASEC:
   Me encanta = 2 · Me gusta = 1 · No me gusta = 0 (sin opción neutra)
   Para cambiar una frase basta con editar este archivo. */
window.NORTH = window.NORTH || {};
NORTH.preguntas = [
  { id: 1,  tipo: 'R', texto: 'Montar o arreglar cosas con mis manos' },
  { id: 2,  tipo: 'R', texto: 'Hacer actividades al aire libre' },
  { id: 3,  tipo: 'R', texto: 'Usar herramientas o máquinas' },
  { id: 4,  tipo: 'R', texto: 'Cuidar plantas o animales' },
  { id: 5,  tipo: 'R', texto: 'Cocinar o preparar cosas siguiendo un proceso' },
  { id: 6,  tipo: 'I', texto: 'Hacer experimentos' },
  { id: 7,  tipo: 'I', texto: 'Resolver problemas de lógica o matemáticas' },
  { id: 8,  tipo: 'I', texto: 'Averiguar cómo funcionan las cosas por dentro' },
  { id: 9,  tipo: 'I', texto: 'Leer o ver vídeos sobre ciencia o tecnología' },
  { id: 10, tipo: 'I', texto: 'Buscar información para responder una duda' },
  { id: 11, tipo: 'A', texto: 'Dibujar, pintar o diseñar' },
  { id: 12, tipo: 'A', texto: 'Escribir historias, poemas o canciones' },
  { id: 13, tipo: 'A', texto: 'Tocar un instrumento o cantar' },
  { id: 14, tipo: 'A', texto: 'Hacer fotos o editar vídeos' },
  { id: 15, tipo: 'A', texto: 'Actuar o hacer teatro' },
  { id: 16, tipo: 'S', texto: 'Ayudar a un compañero que no entiende algo' },
  { id: 17, tipo: 'S', texto: 'Escuchar y aconsejar a mis amigos' },
  { id: 18, tipo: 'S', texto: 'Cuidar de niños pequeños o personas mayores' },
  { id: 19, tipo: 'S', texto: 'Participar en un voluntariado' },
  { id: 20, tipo: 'S', texto: 'Enseñar a otros algo que sé hacer' },
  { id: 21, tipo: 'E', texto: 'Organizar una actividad, una fiesta o un evento' },
  { id: 22, tipo: 'E', texto: 'Convencer a otros de mi idea' },
  { id: 23, tipo: 'E', texto: 'Ser quien dirige un trabajo en grupo' },
  { id: 24, tipo: 'E', texto: 'Vender algo o imaginar mi propio negocio' },
  { id: 25, tipo: 'E', texto: 'Hablar en público o participar en un debate' },
  { id: 26, tipo: 'C', texto: 'Ordenar y clasificar mis apuntes o archivos' },
  { id: 27, tipo: 'C', texto: 'Llevar las cuentas de un dinero o un presupuesto' },
  { id: 28, tipo: 'C', texto: 'Seguir instrucciones paso a paso con precisión' },
  { id: 29, tipo: 'C', texto: 'Trabajar con tablas o con una hoja de cálculo' },
  { id: 30, tipo: 'C', texto: 'Planificar mi semana en una agenda' }
];

/* Orden en que se muestran (mezcladas, como indica la memoria).
   Es fijo para que todos los alumnos vean lo mismo. */
NORTH.ordenTest = [1, 11, 21, 6, 16, 26, 2, 12, 22, 7, 17, 27, 3, 13, 23,
                   8, 18, 28, 4, 14, 24, 9, 19, 29, 5, 15, 25, 10, 20, 30];
