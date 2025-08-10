// Palabras organizadas por categorías (expandidas)
const wordLists = {
  animals: [
    'gato', 'perro', 'elefante', 'león', 'tigre', 'cocodrilo', 'pingüino', 'serpiente', 'jirafa', 'canguro',
    'delfín', 'águila', 'oso', 'mono', 'zorro', 'caballo', 'vaca', 'cerdo', 'oveja', 'gallina',
    'pato', 'conejo', 'ratón', 'ardilla', 'hámster', 'pájaro', 'pez', 'tortuga', 'rana', 'sapo',
    'cabra', 'burro', 'elefante', 'jirafa', 'cebra', 'leopardo', 'pantera', 'tigre', 'lobo', 'zorro',
    'oso polar', 'pingüino', 'ballena', 'tiburón', 'pulpo', 'calamar', 'medusa', 'estrella de mar', 'cangrejo', 'langosta'
  ],
  verbs: [
    'correr', 'saltar', 'nadar', 'volar', 'comer', 'escribir', 'leer', 'aprender', 'practicar', 'enseñar',
    'observar', 'analizar', 'comprender', 'expresar', 'resolver', 'crear', 'diseñar', 'construir', 'desarrollar', 'investigar',
    'comunicar', 'explicar', 'demostrar', 'mostrar', 'presentar', 'organizar', 'planificar', 'coordinar', 'dirigir', 'liderar',
    'gestionar', 'administrar', 'evaluar', 'medir', 'calcular', 'resolver', 'solucionar', 'enfrentar', 'superar', 'lograr',
    'alcanzar', 'completar', 'finalizar', 'terminar', 'acabar', 'comenzar', 'iniciar', 'empezar', 'continuar', 'proseguir'
  ],
  adjectives: [
    'grande', 'pequeño', 'rápido', 'lento', 'feliz', 'inteligente', 'fuerte', 'suave', 'brillante', 'dulce',
    'complejo', 'sencillo', 'detallado', 'preciso', 'eficiente', 'eficaz', 'creativo', 'innovador', 'original', 'único',
    'diferente', 'similar', 'igual', 'distinto', 'especial', 'extraordinario', 'notable', 'importante', 'relevante', 'significativo',
    'claro', 'oscuro', 'luminoso', 'brillante', 'resplandeciente', 'suave', 'duro', 'blando', 'flexible', 'rígido',
    'caliente', 'frío', 'tibio', 'fresco', 'templado', 'agradable', 'desagradable', 'amable', 'cortés', 'educado'
  ],
  complex: [
    'extraordinario', 'investigación', 'desarrollo', 'tecnología', 'comunicación', 'inteligencia', 'aprendizaje', 'conocimiento',
    'capacitación', 'profesional', 'metodología', 'evaluación', 'satisfacción', 'experiencia', 'habilidades', 'competencias',
    'estrategia', 'tendencia', 'innovación', 'transformación', 'optimización', 'implementación', 'sostenibilidad', 'eficiencia',
    'productividad', 'crecimiento', 'expansión', 'globalización', 'integración', 'colaboración', 'cooperación', 'sinergia',
    'resolución', 'adaptabilidad', 'flexibilidad', 'resiliencia', 'sensibilidad', 'empatía', 'intuición', 'percepción', 'análisis',
    'síntesis', 'complejidad', 'diversidad', 'inclusión', 'equidad', 'transparencia', 'integridad', 'responsabilidad', 'ética'
  ]
};

/**
 * Selecciona un número específico de palabras aleatorias de una lista
 * @param {Array} words - Lista completa de palabras
 * @param {number} count - Número de palabras a seleccionar
 * @returns {Array} Lista con las palabras seleccionadas
 */
function selectRandomWords(words, count) {
  if (words.length <= count) {
    return [...words];
  }
  
  const shuffled = [...words].sort(() => 0.5 - Math.random());
  return shuffled.slice(0, count);
}