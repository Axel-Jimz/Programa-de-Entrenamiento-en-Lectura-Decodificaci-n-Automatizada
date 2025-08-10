/**
 * Inicializa la aplicación
 */
function initApp() {
  // Inicializar componentes en orden
  initNavigation();
  initMetronomeUI();
  initMetronome();
  
  // Navegar a la pantalla principal
  navigateTo('main-menu');
  
  console.log('Lector Rítmico inicializado correctamente');
}

// Iniciar la aplicación cuando el DOM esté listo
document.addEventListener('DOMContentLoaded', initApp);