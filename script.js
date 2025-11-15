const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

const timeDisplay = document.getElementById("timeDisplay");
const scoreDisplay = document.getElementById("scoreDisplay");
const bestScoreDisplay = document.getElementById("bestScoreDisplay");
const startPauseButton = document.getElementById("startPauseButton");
const restartButton = document.getElementById("restartButton");
const messageOverlay = document.getElementById("messageOverlay");
const languageSelector = document.getElementById("languageSelector");
const modeSelector = document.getElementById("modeSelector");
const speedButton = document.getElementById("speedButton");
const soundButton = document.getElementById("soundButton");
const scoreLabel = document.getElementById("scoreLabel");
const bestLabel = document.getElementById("bestLabel");
const timeLabel = document.getElementById("timeLabel");
const infoText = document.getElementById("infoText");
const finalScore = document.getElementById("finalScore");
const finalTime = document.getElementById("finalTime");
const finalApples = document.getElementById("finalApples");
const messageTitle = messageOverlay.querySelector(".message-title");
const messageText = messageOverlay.querySelector(".message-text");
const mobileButtons = document.querySelectorAll(".mobile-btn");

const tileCount = 24;
const tileSize = canvas.width / tileCount;

const translations = {
  en: {
    start: "Start",
    pause: "Pause",
    restart: "Restart",
    score: "Score",
    best: "Best",
    time: "Time",
    gameOver: "Game Over",
    pressRestart: "Press R or tap Restart",
    info: "Move: WASD or Arrow keys · Pause: Space · Restart: R",
    classicMode: "Classic Mode",
    portalMode: "Portal Mode",
    speed: "Speed",
    speedNormal: "Normal",
    speedFast: "Fast",
    speedSlow: "Slow",
    soundOn: "Sound: On",
    soundOff: "Sound: Off",
    apples: "Apples",
    modeLabel: "Mode"
  },
  ua: {
    start: "Старт",
    pause: "Пауза",
    restart: "Перезапуск",
    score: "Рахунок",
    best: "Рекорд",
    time: "Час",
    gameOver: "Кінець гри",
    pressRestart: "Натисни R або кнопку Перезапуск",
    info: "Рух: WASD або Стрілки · Пауза: Пробіл · Перезапуск: R",
    classicMode: "Класичний режим",
    portalMode: "Портальний режим",
    speed: "Швидкість",
    speedNormal: "Нормальна",
    speedFast: "Швидка",
    speedSlow: "Повільна",
    soundOn: "Звук: Вкл",
    soundOff: "Звук: Викл",
    apples: "Яблука",
    modeLabel: "Режим"
  }
};

const speedModes = {
  slow: 8,
  normal: 11,
  fast: 14
};

const speedOrder = ["normal", "fast", "slow"];

const state = {
  snake: [],
  snakeMaxLength: 5,
  direction: { x: 1, y: 0 },
  nextDirection: { x: 1, y: 0 },
  food: null,
  foodType: "normal",
  isRunning: false,
  isGameOver: false,
  score: 0,
  bestScore: 0,
  elapsedTimeMs: 0,
  applesEaten: 0,
  speedMode: "normal",
  stepInterval: 1000 / speedModes.normal,
  currentLanguage: "en",
  currentMode: "classic",
  soundEnabled: true
};

let lastTimestamp = 0;
let accumulator = 0;
let synth = null;

function ensureAudioContext() {
  if (!state.soundEnabled) {
    return;
  }
  if (typeof Tone === "undefined") {
    return;
  }
  if (Tone.context.state !== "running") {
    Tone.start();
  }
  if (!synth) {
    synth = new Tone.Synth({
      oscillator: { type: "square" },
      envelope: { attack: 0.01, decay: 0.1, sustain: 0.1, release: 0.2 }
    }).toDestination();
  }
}

function playEatSound() {
  if (!state.soundEnabled) {
    return;
  }
  ensureAudioContext();
  if (!synth) {
    return;
  }
  synth.triggerAttackRelease("C6", "16n");
}

function playGameOverSound() {
  if (!state.soundEnabled) {
    return;
  }
  ensureAudioContext();
  if (!synth) {
    return;
  }
  synth.triggerAttackRelease("G3", "8n");
}

function playClickSound() {
  if (!state.soundEnabled) {
    return;
  }
  ensureAudioContext();
  if (!synth) {
    return;
  }
  synth.triggerAttackRelease("A4", "32n");
}

function loadSettings() {
  const savedBest = parseInt(localStorage.getItem("snakeBestScore") || "0", 10);
  if (!isNaN(savedBest)) {
    state.bestScore = savedBest;
  }
  const savedLang = localStorage.getItem("snakeLanguage");
  if (savedLang && translations[savedLang]) {
    state.currentLanguage = savedLang;
  }
  const savedMode = localStorage.getItem("snakeMode");
  if (savedMode === "classic" || savedMode === "portal") {
    state.currentMode = savedMode;
  }
  const savedSpeedMode = localStorage.getItem("snakeSpeedMode");
  if (savedSpeedMode && speedModes[savedSpeedMode]) {
    state.speedMode = savedSpeedMode;
  }
  const savedSound = localStorage.getItem("snakeSound");
  if (savedSound === "off") {
    state.soundEnabled = false;
  }
  applySpeedFromMode();
}

function applySpeedFromMode() {
  const fps = speedModes[state.speedMode] || speedModes.normal;
  state.stepInterval = 1000 / fps;
}

function formatTime(ms) {
  const totalSeconds = Math.floor(ms / 1000);
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  const m = minutes < 10 ? "0" + minutes : String(minutes);
  const s = seconds < 10 ? "0" + seconds : String(seconds);
  return m + ":" + s;
}

function updateTimeDisplay() {
  timeDisplay.textContent = formatTime(state.elapsedTimeMs);
}

function updateScoreDisplay() {
  scoreDisplay.textContent = String(state.score);
  bestScoreDisplay.textContent = String(state.bestScore);
}

function updateStartPauseLabel() {
  const t = translations[state.currentLanguage];
  startPauseButton.textContent = state.isRunning ? t.pause : t.start;
}

function updateModeLabel() {
  const t = translations[state.currentLanguage];
  modeSelector.textContent = state.currentMode === "classic" ? t.classicMode : t.portalMode;
}

function updateSpeedButtonLabel() {
  const t = translations[state.currentLanguage];
  let key = "speedNormal";
  if (state.speedMode === "fast") {
    key = "speedFast";
  } else if (state.speedMode === "slow") {
    key = "speedSlow";
  }
  speedButton.textContent = t.speed + ": " + t[key];
}

function updateSoundButtonLabel() {
  const t = translations[state.currentLanguage];
  soundButton.textContent = state.soundEnabled ? t.soundOn : t.soundOff;
}

function applyLanguage() {
  const t = translations[state.currentLanguage];
  languageSelector.textContent = state.currentLanguage.toUpperCase();
  scoreLabel.textContent = t.score;
  bestLabel.textContent = t.best;
  timeLabel.textContent = t.time;
  infoText.textContent = t.info;
  restartButton.textContent = t.restart;
  messageTitle.textContent = t.gameOver;
  messageText.textContent = t.pressRestart;
  updateStartPauseLabel();
  updateModeLabel();
  updateSpeedButtonLabel();
  updateSoundButtonLabel();
}

function setLanguage(lang) {
  if (!translations[lang]) {
    return;
  }
  state.currentLanguage = lang;
  localStorage.setItem("snakeLanguage", lang);
  applyLanguage();
}

function toggleLanguage() {
  const next = state.currentLanguage === "en" ? "ua" : "en";
  setLanguage(next);
}

function toggleMode() {
  state.currentMode = state.currentMode === "classic" ? "portal" : "classic";
  localStorage.setItem("snakeMode", state.currentMode);
  updateModeLabel();
  playClickSound();
}

function changeSpeed() {
  const currentIndex = speedOrder.indexOf(state.speedMode);
  const nextIndex = (currentIndex + 1) % speedOrder.length;
  state.speedMode = speedOrder[nextIndex];
  localStorage.setItem("snakeSpeedMode", state.speedMode);
  applySpeedFromMode();
  updateSpeedButtonLabel();
  playClickSound();
}

function toggleSound() {
  state.soundEnabled = !state.soundEnabled;
  localStorage.setItem("snakeSound", state.soundEnabled ? "on" : "off");
  updateSoundButtonLabel();
  if (state.soundEnabled) {
    playClickSound();
  }
}

function resetGameState() {
  state.snake = [];
  state.snakeMaxLength = 5;
  state.direction = { x: 1, y: 0 };
  state.nextDirection = { x: 1, y: 0 };
  state.food = null;
  state.foodType = "normal";
  state.isRunning = false;
  state.isGameOver = false;
  state.score = 0;
  state.elapsedTimeMs = 0;
  state.applesEaten = 0;
  accumulator = 0;
  const centerX = Math.floor(tileCount / 2);
  const centerY = Math.floor(tileCount / 2);
  for (let i = 0; i < state.snakeMaxLength; i++) {
    state.snake.push({ x: centerX - (state.snakeMaxLength - 1 - i), y: centerY });
  }
  placeFood();
  updateScoreDisplay();
  updateTimeDisplay();
  hideGameOverOverlay();
  updateStartPauseLabel();
}

function isSnakeAt(position) {
  for (let i = 0; i < state.snake.length; i++) {
    const segment = state.snake[i];
    if (segment.x === position.x && segment.y === position.y) {
      return true;
    }
  }
  return false;
}

function placeFood() {
  let position;
  do {
    position = {
      x: Math.floor(Math.random() * tileCount),
      y: Math.floor(Math.random() * tileCount)
    };
  } while (isSnakeAt(position));
  state.food = position;
  state.foodType = Math.random() < 0.15 ? "golden" : "normal";
}

function isOppositeDirection(dx, dy) {
  return dx === -state.direction.x && dy === -state.direction.y;
}

function setDirection(dx, dy) {
  if (dx === state.direction.x && dy === state.direction.y) {
    return;
  }
  if (isOppositeDirection(dx, dy)) {
    return;
  }
  state.nextDirection = { x: dx, y: dy };
}

function handleKeyDown(event) {
  const key = event.key;
  const lower = key.toLowerCase();
  if (key === " " || key === "Spacebar") {
    event.preventDefault();
    handleStartPause();
    return;
  }
  if (lower === "r") {
    event.preventDefault();
    restartGame();
    return;
  }
  if (lower === "w" || key === "ArrowUp") {
    event.preventDefault();
    setDirection(0, -1);
    return;
  }
  if (lower === "s" || key === "ArrowDown") {
    event.preventDefault();
    setDirection(0, 1);
    return;
  }
  if (lower === "a" || key === "ArrowLeft") {
    event.preventDefault();
    setDirection(-1, 0);
    return;
  }
  if (lower === "d" || key === "ArrowRight") {
    event.preventDefault();
    setDirection(1, 0);
  }
}

function handleStartPause() {
  if (state.isGameOver) {
    restartGame();
    return;
  }
  state.isRunning = !state.isRunning;
  updateStartPauseLabel();
  playClickSound();
}

function restartGame() {
  resetGameState();
  playClickSound();
}

function handleVisibilityChange() {
  if (document.hidden && state.isRunning && !state.isGameOver) {
    state.isRunning = false;
    updateStartPauseLabel();
  }
}

function update() {
  state.direction = { x: state.nextDirection.x, y: state.nextDirection.y };
  const head = state.snake[state.snake.length - 1];
  let newX = head.x + state.direction.x;
  let newY = head.y + state.direction.y;
  if (state.currentMode === "portal") {
    if (newX < 0) {
      newX = tileCount - 1;
    } else if (newX >= tileCount) {
      newX = 0;
    }
    if (newY < 0) {
      newY = tileCount - 1;
    } else if (newY >= tileCount) {
      newY = 0;
    }
  } else {
    if (newX < 0 || newX >= tileCount || newY < 0 || newY >= tileCount) {
      handleGameOver();
      return;
    }
  }
  const newHead = { x: newX, y: newY };
  if (isSnakeAt(newHead)) {
    handleGameOver();
    return;
  }
  state.snake.push(newHead);
  let ateFood = newHead.x === state.food.x && newHead.y === state.food.y;
  if (ateFood) {
    state.snakeMaxLength += 1;
    state.applesEaten += 1;
    const addScore = state.foodType === "golden" ? 50 : 10;
    state.score += addScore;
    if (state.score > state.bestScore) {
      state.bestScore = state.score;
      localStorage.setItem("snakeBestScore", String(state.bestScore));
    }
    playEatSound();
    placeFood();
  }
  while (state.snake.length > state.snakeMaxLength) {
    state.snake.shift();
  }
  updateScoreDisplay();
}

function handleGameOver() {
  if (state.isGameOver) {
    return;
  }
  state.isGameOver = true;
  state.isRunning = false;
  updateStartPauseLabel();
  playGameOverSound();
  showGameOverOverlay();
}

function showGameOverOverlay() {
  const t = translations[state.currentLanguage];
  messageTitle.textContent = t.gameOver;
  messageText.textContent = t.pressRestart;
  finalScore.textContent = t.score + ": " + state.score;
  finalTime.textContent = t.time + ": " + formatTime(state.elapsedTimeMs);
  finalApples.textContent = t.apples + ": " + state.applesEaten;
  messageOverlay.classList.add("visible");
}

function hideGameOverOverlay() {
  messageOverlay.classList.remove("visible");
}

function drawBackground() {
  ctx.fillStyle = "#050018";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
}

function drawGrid() {
  ctx.strokeStyle = "rgba(255,255,255,0.04)";
  ctx.lineWidth = 1;
  for (let i = 1; i < tileCount; i++) {
    const x = i * tileSize;
    const y = i * tileSize;
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, canvas.height);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(canvas.width, y);
    ctx.stroke();
  }
}

function drawFood() {
  if (!state.food) {
    return;
  }
  const margin = tileSize * 0.15;
  const x = state.food.x * tileSize + margin;
  const y = state.food.y * tileSize + margin;
  const size = tileSize - margin * 2;
  if (state.foodType === "golden") {
    ctx.fillStyle = "#ff6bff";
    ctx.shadowColor = "#ff6bff";
    ctx.shadowBlur = 18;
  } else {
    ctx.fillStyle = "#ffcc00";
    ctx.shadowColor = "#ffcc00";
    ctx.shadowBlur = 14;
  }
  ctx.beginPath();
  ctx.roundRect(x, y, size, size, 6);
  ctx.fill();
  ctx.shadowBlur = 0;
}

function drawSnake() {
  if (!state.snake.length) {
    return;
  }
  for (let i = 0; i < state.snake.length; i++) {
    const segment = state.snake[i];
    const isHead = i === state.snake.length - 1;
    const margin = tileSize * 0.12;
    const x = segment.x * tileSize + margin;
    const y = segment.y * tileSize + margin;
    const size = tileSize - margin * 2;
    if (isHead) {
      ctx.fillStyle = "#ffffff";
      ctx.shadowColor = "#00ffcc";
      ctx.shadowBlur = 22;
    } else {
      const ratio = i / state.snake.length;
      const green = 255;
      const blue = Math.floor(180 + ratio * 60);
      ctx.fillStyle = "rgb(0," + green + "," + blue + ")";
      ctx.shadowColor = "#00ffcc";
      ctx.shadowBlur = 14;
    }
    ctx.beginPath();
    ctx.roundRect(x, y, size, size, 8);
    ctx.fill();
    ctx.shadowBlur = 0;
  }
}

function draw() {
  drawBackground();
  drawGrid();
  drawFood();
  drawSnake();
}

function gameLoop(timestamp) {
  if (!lastTimestamp) {
    lastTimestamp = timestamp;
  }
  const delta = timestamp - lastTimestamp;
  lastTimestamp = timestamp;
  if (state.isRunning && !state.isGameOver) {
    accumulator += delta;
    state.elapsedTimeMs += delta;
    updateTimeDisplay();
    while (accumulator >= state.stepInterval) {
      update();
      accumulator -= state.stepInterval;
    }
  }
  draw();
  window.requestAnimationFrame(gameLoop);
}

function handleTouchControls() {
  let startX = null;
  let startY = null;
  const threshold = 24;
  canvas.addEventListener("touchstart", function (event) {
    const touch = event.touches[0];
    startX = touch.clientX;
    startY = touch.clientY;
  }, { passive: true });
  canvas.addEventListener("touchend", function (event) {
    if (startX === null || startY === null) {
      return;
    }
    const touch = event.changedTouches[0];
    const dx = touch.clientX - startX;
    const dy = touch.clientY - startY;
    if (Math.abs(dx) < threshold && Math.abs(dy) < threshold) {
      startX = null;
      startY = null;
      return;
    }
    if (Math.abs(dx) > Math.abs(dy)) {
      if (dx > 0) {
        setDirection(1, 0);
      } else {
        setDirection(-1, 0);
      }
    } else {
      if (dy > 0) {
        setDirection(0, 1);
      } else {
        setDirection(0, -1);
      }
    }
    startX = null;
    startY = null;
  }, { passive: true });
}

function handleMobileButtons() {
  mobileButtons.forEach(function (button) {
    button.addEventListener("click", function () {
      const dir = button.getAttribute("data-dir");
      if (dir === "up") {
        setDirection(0, -1);
      } else if (dir === "down") {
        setDirection(0, 1);
      } else if (dir === "left") {
        setDirection(-1, 0);
      } else if (dir === "right") {
        setDirection(1, 0);
      }
    });
  });
}

function init() {
  loadSettings();
  applyLanguage();
  updateScoreDisplay();
  updateTimeDisplay();
  resetGameState();
  document.addEventListener("keydown", handleKeyDown);
  document.addEventListener("visibilitychange", handleVisibilityChange);
  languageSelector.addEventListener("click", function () {
    toggleLanguage();
    playClickSound();
  });
  modeSelector.addEventListener("click", toggleMode);
  speedButton.addEventListener("click", changeSpeed);
  soundButton.addEventListener("click", toggleSound);
  startPauseButton.addEventListener("click", handleStartPause);
  restartButton.addEventListener("click", restartGame);
  handleTouchControls();
  handleMobileButtons();
  window.requestAnimationFrame(gameLoop);
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", init);
} else {
  init();
}
