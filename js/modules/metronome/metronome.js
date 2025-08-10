/**
 * Estado del módulo Metrónomo
 */
const metronomeState = {
  audioContext: null,
  bpm: 40,
  isRunning: false,
  interval: null,
  currentCategory: 'animals',
  shuffledWords: [],
  currentWordIndex: 0,
  wordsPerSession: 15, // Límite de palabras por sesión
  sessionCount: 0, // Contador de sesiones
  stats: {
    wordsShown: 0,
    startTime: null,
    duration: 0,
    completedCycles: 0
  }
};

/**
 * Inicializa el módulo Metrónomo
 */
function initMetronome() {
  // Cargar contador de sesiones
  metronomeState.sessionCount = parseInt(localStorage.getItem('metronomeSessionCount') || '0', 10);
  
  // Inicializar contexto de audio
  initializeAudioContext();
  
  // Escuchar eventos
  document.addEventListener('screenChanged', (e) => {
    if (e.detail.screen === 'metronome') {
      resetMetronome();
    }
  });
  
  document.addEventListener('metronome:categoryChanged', (e) => {
    changeCategory(e.detail.category);
  });
  
  document.addEventListener('metronome:bpmDecreased', decreaseBPM);
  document.addEventListener('metronome:bpmIncreased', increaseBPM);
  document.addEventListener('metronome:start', startMetronome);
  document.addEventListener('metronome:stop', stopMetronome);
  document.addEventListener('metronome:reset', resetMetronome);
  document.addEventListener('metronome:statsClosed', resetMetronome);
  
  // Inicializar estado
  resetMetronome();
}

/**
 * Inicializa el contexto de audio
 */
function initializeAudioContext() {
  try {
    metronomeState.audioContext = new (window.AudioContext || window.webkitAudioContext)();
    
    // Manejar activación en móviles
    const handleUserGesture = () => {
      if (metronomeState.audioContext.state === 'suspended') {
        metronomeState.audioContext.resume();
      }
      document.removeEventListener('touchstart', handleUserGesture);
      document.removeEventListener('click', handleUserGesture);
    };
    
    document.addEventListener('touchstart', handleUserGesture);
    document.addEventListener('click', handleUserGesture);
  } catch (e) {
    console.warn('Web Audio API no soportado', e);
  }
}

/**
 * Cambia la categoría de palabras
 * @param {string} category - Nueva categoría
 */
function changeCategory(category) {
  metronomeState.currentCategory = category;
  resetMetronome();
}

/**
 * Disminuye el BPM
 */
function decreaseBPM() {
  if (metronomeState.bpm > 40) {
    metronomeState.bpm -= 5;
    updateMetronomeUI(metronomeState);
    if (metronomeState.isRunning) restartMetronome();
  }
}

/**
 * Aumenta el BPM
 */
function increaseBPM() {
  if (metronomeState.bpm < 80) {
    metronomeState.bpm += 5;
    updateMetronomeUI(metronomeState);
    if (metronomeState.isRunning) restartMetronome();
  }
}

/**
 * Restablece el estado del módulo
 */
function resetMetronome() {
  // Obtener todas las palabras de la categoría
  const allWords = wordLists[metronomeState.currentCategory] || [];
  
  // Seleccionar 15 palabras aleatorias
  metronomeState.shuffledWords = selectRandomWords(allWords, metronomeState.wordsPerSession);
  metronomeState.currentWordIndex = 0;
  
  // Reiniciar estadísticas
  metronomeState.stats.wordsShown = 0;
  metronomeState.stats.startTime = null;
  metronomeState.stats.duration = 0;
  
  // Detener si está corriendo
  if (metronomeState.isRunning) {
    stopMetronome();
  }
  
  // Actualizar UI
  metronomeState.isRunning = false;
  updateMetronomeUI({
    ...metronomeState,
    currentWord: metronomeState.shuffledWords[0] || 'Selecciona una categoría'
  });
}

/**
 * Reinicia el metrónomo con nueva configuración
 */
function restartMetronome() {
  stopMetronome();
  startMetronome();
}

/**
 * Inicia el metrónomo
 */
function startMetronome() {
  // Verificar que haya palabras seleccionadas
  if (metronomeState.shuffledWords.length === 0) {
    const allWords = wordLists[metronomeState.currentCategory] || [];
    metronomeState.shuffledWords = selectRandomWords(allWords, metronomeState.wordsPerSession);
  }
  
  // Resumir contexto de audio si está suspendido
  if (metronomeState.audioContext && metronomeState.audioContext.state === 'suspended') {
    metronomeState.audioContext.resume();
  }
  
  // Iniciar temporizador
  metronomeState.stats.startTime = Date.now();
  
  metronomeState.isRunning = true;
  metronomeState.currentWordIndex = 0;
  
  const interval = 60000 / metronomeState.bpm; // ms por clic
  metronomeState.interval = setInterval(() => {
    playClick();
    showNextWord();
    
    // Verificar si se completó la sesión (15 palabras)
    if (metronomeState.currentWordIndex === 0 && metronomeState.stats.wordsShown > 0) {
      metronomeState.stats.completedCycles++;
      
      // Calcular duración
      const endTime = Date.now();
      const durationMs = endTime - metronomeState.stats.startTime;
      metronomeState.stats.duration = Math.floor(durationMs / 1000);
      
      // Guardar en historial
      saveSessionHistory();
      
      // Ajustar dificultad
      adjustDifficulty();
      
      // Verificar logros
      checkAchievements();
      
      // Mostrar estadísticas
      stopMetronome();
      showMetronomeStats();
    }
  }, interval);
  
  updateMetronomeUI(metronomeState);
}

/**
 * Detiene el metrónomo
 */
function stopMetronome() {
  if (metronomeState.interval) {
    clearInterval(metronomeState.interval);
    metronomeState.interval = null;
  }
  metronomeState.isRunning = false;
  
  // Calcular duración si hay un inicio de tiempo
  if (metronomeState.stats.startTime) {
    const endTime = Date.now();
    const durationMs = endTime - metronomeState.stats.startTime;
    metronomeState.stats.duration = Math.floor(durationMs / 1000);
  }
  
  updateMetronomeUI(metronomeState);
}

/**
 * Reproduce un sonido de clic
 */
function playClick() {
  if (!metronomeState.audioContext) return;
  
  try {
    const oscillator = metronomeState.audioContext.createOscillator();
    const gainNode = metronomeState.audioContext.createGain();
    
    oscillator.type = 'square';
    oscillator.frequency.value = 800;
    gainNode.gain.value = 0.3;
    
    oscillator.connect(gainNode);
    gainNode.connect(metronomeState.audioContext.destination);
    
    oscillator.start();
    oscillator.stop(metronomeState.audioContext.currentTime + 0.05);
    
    // Animación visual
    toggleClass(metronomeUIState.wordDisplay, 'metronome-active', true);
    setTimeout(() => {
      toggleClass(metronomeUIState.wordDisplay, 'metronome-active', false);
    }, 300);
  } catch (e) {
    console.error('Error al reproducir sonido', e);
  }
}

/**
 * Muestra la siguiente palabra
 */
function showNextWord() {
  if (metronomeState.shuffledWords.length === 0) return;
  
  const word = metronomeState.shuffledWords[metronomeState.currentWordIndex];
  setText(metronomeUIState.wordDisplay, word);
  
  metronomeState.currentWordIndex = 
    (metronomeState.currentWordIndex + 1) % metronomeState.shuffledWords.length;
  
  // Actualizar contador de palabras
  metronomeState.stats.wordsShown++;
  
  // Actualizar progreso
  updateProgress();
}

/**
 * Actualiza la barra de progreso
 */
function updateProgress() {
  if (!metronomeUIState.progressContainer) return;
  
  const progress = (metronomeState.currentWordIndex / metronomeState.wordsPerSession) * 100;
  metronomeUIState.progressFill.style.width = `${progress}%`;
  setText(metronomeUIState.progressText, 
    `${metronomeState.currentWordIndex}/${metronomeState.wordsPerSession}`);
}

/**
 * Ajusta dinámicamente la velocidad basado en el desempeño del usuario
 */
function adjustDifficulty() {
  // Si completó el ciclo con éxito, aumentar velocidad
  if (metronomeState.stats.wordsShown >= metronomeState.wordsPerSession) {
    if (metronomeState.bpm < 80) {
      metronomeState.bpm += 2; // Aumentar 2 PPM
      console.log(`[ADAPTACIÓN] Aumentando velocidad a ${metronomeState.bpm} PPM`);
    }
  } 
  // Si no completó el ciclo, reducir velocidad
  else if (metronomeState.stats.wordsShown > 0) {
    if (metronomeState.bpm > 40) {
      metronomeState.bpm -= 1; // Reducir 1 PPM
      console.log(`[ADAPTACIÓN] Reduciendo velocidad a ${metronomeState.bpm} PPM`);
    }
  }
  
  updateMetronomeUI(metronomeState);
}

/**
 * Guarda el historial de la sesión
 */
function saveSessionHistory() {
  // Incrementar contador de sesiones
  metronomeState.sessionCount++;
  localStorage.setItem('metronomeSessionCount', metronomeState.sessionCount);
  
  // Guardar en historial
  const historicalData = JSON.parse(localStorage.getItem('metronomeHistory') || '[]');
  historicalData.push({
    date: new Date().toISOString(),
    bpm: metronomeState.bpm,
    completion: metronomeState.stats.wordsShown / metronomeState.wordsPerSession,
    wordsShown: metronomeState.stats.wordsShown,
    duration: metronomeState.stats.duration
  });
  
  // Limitar a las últimas 7 sesiones
  if (historicalData.length > 7) {
    historicalData.shift();
  }
  
  localStorage.setItem('metronomeHistory', JSON.stringify(historicalData));
  
  // Actualizar gráfico
  if (typeof updateProgressChart === 'function') {
    updateProgressChart(historicalData);
  }
}

/**
 * Verifica y concede logros
 */
function checkAchievements() {
  const achievedIds = JSON.parse(localStorage.getItem('achievedAchievements') || '[]');
  let newAchievements = [];
  
  // Verificar logro de primera sesión
  if (metronomeState.sessionCount === 1 && !achievedIds.includes('first_session')) {
    achievedIds.push('first_session');
    newAchievements.push('first_session');
  }
  
  // Verificar logro de velocidad 50 PPM
  if (metronomeState.bpm >= 50 && !achievedIds.includes('speed_milestone_50')) {
    achievedIds.push('speed_milestone_50');
    newAchievements.push('speed_milestone_50');
  }
  
  // Verificar logro de velocidad 60 PPM
  if (metronomeState.bpm >= 60 && !achievedIds.includes('speed_milestone_60')) {
    achievedIds.push('speed_milestone_60');
    newAchievements.push('speed_milestone_60');
  }
  
  // Verificar logro de 10 sesiones
  if (metronomeState.sessionCount >= 10 && !achievedIds.includes('10_sessions')) {
    achievedIds.push('10_sessions');
    newAchievements.push('10_sessions');
  }
  
  // Verificar logro de sesión perfecta
  if (metronomeState.stats.wordsShown === metronomeState.wordsPerSession && 
      !achievedIds.includes('perfect_session')) {
    achievedIds.push('perfect_session');
    newAchievements.push('perfect_session');
  }
  
  // Guardar logros
  localStorage.setItem('achievedAchievements', JSON.stringify(achievedIds));
  
  // Mostrar notificación si hay nuevos logros
  if (newAchievements.length > 0 && typeof showAchievementNotification === 'function') {
    showAchievementNotification(newAchievements);
  }
  
  // Actualizar interfaz de logros
  if (typeof loadAchievements === 'function') {
    loadAchievements();
  }
}