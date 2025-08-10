/**
 * Estado del módulo Metrónomo UI
 */
const metronomeUIState = {
  categoryContainer: null,
  bpmDownBtn: null,
  bpmUpBtn: null,
  toggleBtn: null,
  resetBtn: null,
  bpmDisplay: null,
  wordDisplay: null,
  statsContainer: null,
  statsCloseBtn: null,
  categoryButtons: null,
  progressContainer: null,
  progressFill: null,
  progressText: null,
  chartSpeed: null,
  chartCompletion: null
};

/**
 * Inicializa la interfaz de usuario del metrónomo
 */
function initMetronomeUI() {
  // Obtener referencias a elementos
  metronomeUIState.categoryContainer = $('#metronome-category');
  metronomeUIState.bpmDownBtn = $('#metronome-bpm-down');
  metronomeUIState.bpmUpBtn = $('#metronome-bpm-up');
  metronomeUIState.toggleBtn = $('#metronome-toggle');
  metronomeUIState.resetBtn = $('#metronome-reset');
  metronomeUIState.bpmDisplay = $('#metronome-bpm');
  metronomeUIState.wordDisplay = $('#metronome-word');
  metronomeUIState.statsContainer = $('#metronome-stats');
  metronomeUIState.statsCloseBtn = $('#metronome-stats-close');
  metronomeUIState.progressFill = $('.progress-fill');
  metronomeUIState.progressText = $('.progress-text');
  metronomeUIState.chartSpeed = $('#chart-speed');
  metronomeUIState.chartCompletion = $('#chart-completion');
  
  // Crear botones de categoría
  createMetronomeCategoryButtons();
  
  // Configurar eventos
  setupMetronomeEventListeners();
  
  // Inicializar UI
  updateMetronomeUI({
    isRunning: false,
    bpm: 40,
    currentCategory: 'animals',
    currentWord: 'Selecciona palabras y presiona ▶',
    stats: metronomeState.stats
  });
  
  // Inicializar sistema de logros
  initAchievementsSystem();
  
  // Inicializar personalización visual
  initVisualCustomization();
  
  // Cargar historial de progreso
  loadProgressHistory();
}

/**
 * Crea los botones de categoría para metrónomo
 */
function createMetronomeCategoryButtons() {
  const categories = [
    { id: 'animals', name: 'Animales' },
    { id: 'verbs', name: 'Verbos' },
    { id: 'adjectives', name: 'Adjetivos' },
    { id: 'complex', name: 'Palabras Complejas' }
  ];
  
  // Limpiar contenedor
  metronomeUIState.categoryContainer.innerHTML = '';
  
  // Crear y agregar botones
  categories.forEach(category => {
    const button = document.createElement('button');
    button.className = 'category-btn';
    button.dataset.cat = category.id;
    button.textContent = category.name;
    
    // Establecer activo para animales por defecto
    if (category.id === 'animals') {
      button.classList.add('active');
    }
    
    metronomeUIState.categoryContainer.appendChild(button);
  });
  
  // Actualizar referencia a botones
  metronomeUIState.categoryButtons = $$('#metronome-category .category-btn');
}

/**
 * Configura los listeners de eventos
 */
function setupMetronomeEventListeners() {
  // Categorías
  if (metronomeUIState.categoryButtons) {
    metronomeUIState.categoryButtons.forEach(btn => {
      btn.addEventListener('click', () => {
        // Remover clase activa de todos los botones
        metronomeUIState.categoryButtons.forEach(b => {
          b.classList.remove('active');
        });
        
        // Agregar clase activa al botón clickeado
        btn.classList.add('active');
        
        document.dispatchEvent(new CustomEvent('metronome:categoryChanged', {
          detail: { category: btn.dataset.cat }
        }));
      });
    });
  }
  
  // BPM
  if (metronomeUIState.bpmDownBtn) {
    metronomeUIState.bpmDownBtn.addEventListener('click', () => {
      document.dispatchEvent(new CustomEvent('metronome:bpmDecreased'));
    });
  }
  
  if (metronomeUIState.bpmUpBtn) {
    metronomeUIState.bpmUpBtn.addEventListener('click', () => {
      document.dispatchEvent(new CustomEvent('metronome:bpmIncreased'));
    });
  }
  
  // Controles
  if (metronomeUIState.toggleBtn) {
    metronomeUIState.toggleBtn.addEventListener('click', () => {
      if (metronomeState.isRunning) {
        document.dispatchEvent(new CustomEvent('metronome:stop'));
      } else {
        document.dispatchEvent(new CustomEvent('metronome:start'));
      }
    });
  }
  
  if (metronomeUIState.resetBtn) {
    metronomeUIState.resetBtn.addEventListener('click', () => {
      document.dispatchEvent(new CustomEvent('metronome:reset'));
    });
  }
  
  // Cerrar estadísticas
  if (metronomeUIState.statsCloseBtn) {
    metronomeUIState.statsCloseBtn.addEventListener('click', () => {
      metronomeUIState.statsContainer.style.display = 'none';
      document.dispatchEvent(new CustomEvent('metronome:statsClosed'));
    });
  }
}

/**
 * Inicializa el sistema de logros
 */
function initAchievementsSystem() {
  loadAchievements();
}

/**
 * Carga y muestra los logros
 */
function loadAchievements() {
  const achievementsGrid = $('#achievements-grid');
  if (!achievementsGrid) return;
  
  // Definir logros
  const achievements = [
    {
      id: 'first_session',
      title: 'Primera Sesión',
      description: 'Completa tu primera sesión de entrenamiento',
      icon: '🎯',
      achieved: false
    },
    {
      id: 'speed_milestone_50',
      title: 'Velocista',
      description: 'Alcanza 50 PPM',
      icon: '⚡',
      achieved: false
    },
    {
      id: 'speed_milestone_60',
      title: 'Experto',
      description: 'Alcanza 60 PPM',
      icon: '🚀',
      achieved: false
    },
    {
      id: '10_sessions',
      title: 'Comprometido',
      description: 'Completa 10 sesiones',
      icon: '🏆',
      achieved: false
    },
    {
      id: 'perfect_session',
      title: 'Maestría',
      description: 'Completa una sesión perfecta (15/15)',
      icon: '🌟',
      achieved: false
    }
  ];
  
  // Cargar estado de logros desde localStorage
  const achievedIds = JSON.parse(localStorage.getItem('achievedAchievements') || '[]');
  
  // Crear elementos de logros
  achievementsGrid.innerHTML = '';
  achievements.forEach(achievement => {
    achievement.achieved = achievedIds.includes(achievement.id);
    
    const achievementEl = document.createElement('div');
    achievementEl.className = `achievement ${achievement.achieved ? 'achieved' : ''}`;
    achievementEl.innerHTML = `
      <div class="achievement-icon">${achievement.icon}</div>
      <div class="achievement-info">
        <div class="achievement-title">${achievement.title}</div>
        <div class="achievement-desc">${achievement.description}</div>
      </div>
    `;
    
    achievementsGrid.appendChild(achievementEl);
  });
}

/**
 * Muestra notificación de logro obtenido
 * @param {Array} achievementIds - IDs de logros obtenidos
 */
function showAchievementNotification(achievementIds) {
  const achievements = {
    'first_session': { title: '¡Bienvenido!', message: 'Has completado tu primera sesión de entrenamiento' },
    'speed_milestone_50': { title: '¡Velocista!', message: 'Has alcanzado 50 PPM. ¡Sigue así!' },
    'speed_milestone_60': { title: '¡Experto!', message: 'Has alcanzado 60 PPM. ¡Eres un maestro de la lectura!' },
    '10_sessions': { title: '¡Comprometido!', message: 'Has completado 10 sesiones. ¡Tu dedicación es admirable!' },
    'perfect_session': { title: '¡Maestría!', message: 'Has completado una sesión perfecta. ¡Increíble!' }
  };
  
  achievementIds.forEach(id => {
    const achievement = achievements[id];
    if (achievement) {
      // Crear notificación
      const notification = document.createElement('div');
      notification.className = 'achievement-notification';
      notification.innerHTML = `
        <div class="notification-icon">🏆</div>
        <div class="notification-content">
          <div class="notification-title">${achievement.title}</div>
          <div class="notification-message">${achievement.message}</div>
        </div>
      `;
      
      document.body.appendChild(notification);
      
      // Eliminar después de 5 segundos
      setTimeout(() => {
        notification.style.opacity = '0';
        setTimeout(() => {
          document.body.removeChild(notification);
        }, 500);
      }, 5000);
    }
  });
}

/**
 * Inicializa la personalización visual
 */
function initVisualCustomization() {
  // Cargar preferencias guardadas
  const savedPreset = localStorage.getItem('colorPreset') || 'default';
  applyColorPreset(savedPreset);
  
  const savedFontSize = localStorage.getItem('fontSize') || 'mediano';
  changeFontSize(0, savedFontSize);
  
  // Configurar eventos para presets de color
  $$('.color-preset').forEach(btn => {
    btn.addEventListener('click', () => {
      const preset = btn.dataset.preset;
      applyColorPreset(preset);
      
      // Guardar preferencia
      localStorage.setItem('colorPreset', preset);
    });
  });
  
  // Configurar eventos para tamaño de fuente
  $('#font-down').addEventListener('click', () => {
    changeFontSize(-1);
  });
  
  $('#font-up').addEventListener('click', () => {
    changeFontSize(1);
  });
}

/**
 * Aplica un preset de color
 * @param {string} preset - Nombre del preset
 */
function applyColorPreset(preset) {
  // Remover todos los presets
  document.body.classList.remove('dyslexia-mode', 'dark-mode', 'high-contrast-mode');
  
  // Aplicar el seleccionado
  switch (preset) {
    case 'dyslexia':
      document.body.classList.add('dyslexia-mode');
      break;
    case 'dark':
      document.body.classList.add('dark-mode');
      break;
    case 'high-contrast':
      document.body.classList.add('high-contrast-mode');
      break;
    default:
      // Modo normal, no se añade clase
      break;
  }
}

/**
 * Cambia el tamaño de fuente
 * @param {number} direction - Dirección del cambio (+1 o -1)
 * @param {string} [size] - Tamaño específico (opcional)
 */
function changeFontSize(direction, size) {
  const fontSizes = ['pequeño', 'mediano', 'grande', 'muy-grande'];
  let currentSize = size || localStorage.getItem('fontSize') || 'mediano';
  let currentIndex = fontSizes.indexOf(currentSize);
  
  if (direction !== 0) {
    currentIndex = Math.max(0, Math.min(fontSizes.length - 1, currentIndex + direction));
  }
  
  currentSize = fontSizes[currentIndex];
  
  // Remover todos los tamaños
  document.body.classList.remove('font-small', 'font-large', 'font-xlarge');
  
  // Aplicar el nuevo tamaño
  switch (currentSize) {
    case 'pequeño':
      document.body.classList.add('font-small');
      break;
    case 'grande':
      document.body.classList.add('font-large');
      break;
    case 'muy-grande':
      document.body.classList.add('font-xlarge');
      break;
    default:
      // Tamaño mediano, no se añade clase
      break;
  }
  
  // Actualizar UI
  setText('#font-value', currentSize);
  
  // Guardar preferencia
  localStorage.setItem('fontSize', currentSize);
}

/**
 * Carga el historial de progreso para el gráfico
 */
function loadProgressHistory() {
  const historicalData = JSON.parse(localStorage.getItem('metronomeHistory') || '[]');
  
  if (historicalData.length > 0 && metronomeUIState.chartSpeed && metronomeUIState.chartCompletion) {
    updateProgressChart(historicalData);
  }
}

/**
 * Actualiza el gráfico de progreso
 * @param {Array} historicalData - Datos históricos
 */
function updateProgressChart(historicalData) {
  const maxBpm = 80;
  
  // Limpiar gráficos
  metronomeUIState.chartSpeed.innerHTML = '';
  metronomeUIState.chartCompletion.innerHTML = '';
  
  // Crear barras para cada sesión
  historicalData.forEach((session, index) => {
    const speedHeight = (session.bpm / maxBpm) * 100;
    const completionHeight = session.completion * 100;
    
    const speedBar = document.createElement('div');
    speedBar.className = 'bar';
    speedBar.style.height = `${speedHeight}%`;
    speedBar.style.left = `${index * 12.5}%`;
    speedBar.title = `Velocidad: ${session.bpm} PPM`;
    
    const completionBar = document.createElement('div');
    completionBar.className = 'bar';
    completionBar.style.height = `${completionHeight}%`;
    completionBar.style.backgroundColor = '#10b981';
    completionBar.style.left = `${index * 12.5 + 6}%`;
    completionBar.title = `Completitud: ${(session.completion * 100).toFixed(0)}%`;
    
    metronomeUIState.chartSpeed.appendChild(speedBar);
    metronomeUIState.chartCompletion.appendChild(completionBar);
  });
}

/**
 * Actualiza la interfaz de usuario
 * @param {Object} state - Estado actual
 */
function updateMetronomeUI(state) {
  // Actualizar botones de categoría
  if (metronomeUIState.categoryButtons) {
    metronomeUIState.categoryButtons.forEach(btn => {
      btn.classList.toggle('active', btn.dataset.cat === state.currentCategory);
    });
  }
  
  // Actualizar BPM
  if (metronomeUIState.bpmDisplay) {
    setText(metronomeUIState.bpmDisplay, state.bpm);
  }
  
  // Actualizar estado de controles
  if (metronomeUIState.toggleBtn) {
    metronomeUIState.toggleBtn.innerHTML = state.isRunning ? 
      '<span>⏹</span> Detener' : '<span>▶</span> Iniciar';
  }
  
  if (metronomeUIState.resetBtn) {
    metronomeUIState.resetBtn.disabled = false;
  }
  
  // Actualizar palabra actual
  if (metronomeUIState.wordDisplay) {
    const word = state.currentWord || 'Selecciona una categoría';
    setText(metronomeUIState.wordDisplay, word);
  }
  
  // Actualizar estadísticas si están disponibles
  if (state.stats && metronomeUIState.statsContainer) {
    setText('#metronome-stats-words', state.stats.wordsShown);
    setText('#metronome-stats-time', formatTime(state.stats.duration));
    setText('#metronome-stats-bpm', `${state.bpm} PPM`);
    setText('#metronome-stats-category', getCategoryName(state.currentCategory));
  }
  
  // Actualizar progreso
  if (metronomeUIState.progressText) {
    const current = state.currentWordIndex || 0;
    setText(metronomeUIState.progressText, 
      `${current}/${metronomeState.wordsPerSession}`);
    
    if (metronomeUIState.progressFill) {
      const progress = (current / metronomeState.wordsPerSession) * 100;
      metronomeUIState.progressFill.style.width = `${progress}%`;
    }
  }
}

/**
 * Muestra el resumen de estadísticas
 */
function showMetronomeStats() {
  if (metronomeUIState.statsContainer) {
    metronomeUIState.statsContainer.style.display = 'block';
  }
}

/**
 * Formatea el tiempo en minutos y segundos
 * @param {number} seconds - Tiempo en segundos
 * @returns {string} Tiempo formateado
 */
function formatTime(seconds) {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
}

/**
 * Obtiene el nombre completo de una categoría
 * @param {string} categoryId - ID de la categoría
 * @returns {string} Nombre de la categoría
 */
function getCategoryName(categoryId) {
  const categories = {
    'animals': 'Animales',
    'verbs': 'Verbos',
    'adjectives': 'Adjetivos',
    'complex': 'Palabras Complejas'
  };
  
  return categories[categoryId] || categoryId;
}