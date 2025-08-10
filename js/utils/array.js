/**
 * Baraja un array usando el algoritmo de Fisher-Yates
 * @param {Array} array - Array a barajar
 * @returns {Array} Nuevo array barajado
 */
function shuffleArray(array) {
  const newArray = [...array];
  for (let i = newArray.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [newArray[i], newArray[j]] = [newArray[j], newArray[i]];
  }
  return newArray;
}

/**
 * Obtiene un elemento aleatorio de un array
 * @param {Array} array - Array de entrada
 * @returns {*} Elemento aleatorio
 */
function getRandomElement(array) {
  if (array.length === 0) return undefined;
  return array[Math.floor(Math.random() * array.length)];
}