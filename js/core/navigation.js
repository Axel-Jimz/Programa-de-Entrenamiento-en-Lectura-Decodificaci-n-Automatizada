/**
 * Estado global de navegación
 */
const navigationState = {
  currentScreen: 'main-menu',
  screens: []
};

/**
 * Inicializa la navegación
 */
function initNavigation() {
  // Registrar todas las pantallas
  navigationState.screens = Array.from($$('.screen')).map(screen => screen.id);
  
  // Configurar eventos para botones de navegación
  document.addEventListener('click', (e) => {
    const target = e.target.closest('[data-action="navigate"]');
    if (target) {
      e.preventDefault();
      navigateTo(target.dataset.target);
    }
  });
}

/**
 * Navega a una pantalla específica
 * @param {string} screenId - ID de la pantalla
 */
function navigateTo(screenId) {
  // Validar pantalla
  if (!navigationState.screens.includes(screenId)) {
    console.warn(`Pantalla no encontrada: ${screenId}`);
    return;
  }
  
  // Ocultar pantalla actual
  if (navigationState.currentScreen) {
    toggleClass($(`#${navigationState.currentScreen}`), 'active', false);
  }
  
  // Mostrar nueva pantalla
  toggleClass($(`#${screenId}`), 'active', true);
  navigationState.currentScreen = screenId;
  
  // Emitir evento personalizado
  document.dispatchEvent(new CustomEvent('screenChanged', {
    detail: { screen: screenId }
  }));
}