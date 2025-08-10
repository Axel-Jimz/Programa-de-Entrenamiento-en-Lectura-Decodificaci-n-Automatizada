/**
 * Obtiene un elemento del DOM
 * @param {string} selector - Selector CSS
 * @returns {Element} Elemento del DOM
 */
function $(selector) {
  return document.querySelector(selector);
}

/**
 * Obtiene todos los elementos que coinciden con el selector
 * @param {string} selector - Selector CSS
 * @returns {NodeList} Lista de elementos
 */
function $$(selector) {
  return document.querySelectorAll(selector);
}

/**
 * Agrega un evento a un elemento
 * @param {Element} element - Elemento del DOM
 * @param {string} event - Nombre del evento
 * @param {Function} handler - Función manejadora
 */
function on(element, event, handler) {
  element.addEventListener(event, handler);
}

/**
 * Actualiza el texto de un elemento
 * @param {Element|string} element - Elemento o selector
 * @param {string} text - Texto a establecer
 */
function setText(element, text) {
  if (typeof element === 'string') {
    element = $(element);
  }
  if (element) {
    element.textContent = text;
  }
}

/**
 * Agrega o remueve una clase
 * @param {Element} element - Elemento del DOM
 * @param {string} className - Nombre de la clase
 * @param {boolean} force - Forzar agregar/remover
 */
function toggleClass(element, className, force) {
  if (force === undefined) {
    element.classList.toggle(className);
  } else if (force) {
    element.classList.add(className);
  } else {
    element.classList.remove(className);
  }
}