# Neon Snake 🐍💡

A small neon-styled Snake game built with **HTML + CSS + JavaScript**.  
Features include:

- English / Ukrainian language toggle
- Classic and Portal game modes
- Multiple speed presets
- Mobile touch controls (swipes + on-screen buttons)
- Synthesized sound effects using [Tone.js](https://tonejs.github.io/)
- Local high score and settings saved in `localStorage`

---

## Translations & Languages


![Language toggle: English and Ukrainian](imgs/language-toggle.png)

---

## Table of Contents

1. [Intro](#Neon Snake)
2. [How to Download and Run](#how-to-download-and-run)  
   - [Option 1: Using Git (recommended)](#option-1-using-git-recommended)  
   - [Option 2: Download ZIP](#option-2-download-zip)  
   - [How to Run Locally](#how-to-run-locally)  
3. [Project Structure](#project-structure)  
4. [File Responsibilities](#file-responsibilities)  
5. [How the Game Works](#how-the-game-works)  
   - [Game State](#game-state)  
   - [Game Loop & Timing](#game-loop--timing)  
   - [Classic Mode vs Portal Mode](#classic-mode-vs-portal-mode)  
   - [Speed Modes](#speed-modes)  
   - [Controls](#controls)  
   - [Sounds (Tone.js)](#sounds-tonejs)  
   - [Saved Settings (localStorage)](#saved-settings-localstorage)  
6. [Translations & Languages](#translations--languages)  
   - [Language Toggle Screenshot](#language-toggle-screenshot)  
   - [How Translations Work in Code](#how-translations-work-in-code)  
   - [Adding a New Language](#adding-a-new-language)  
7. [Customizing the Game](#customizing-the-game)

---


## How to Download and Run

You only need a **modern web browser** (Chrome, Edge, Firefox, Safari, etc.).  
No build step, no bundlers, no package managers required.

### Option 1: Using Git (recommended)

1. Open a terminal (Command Prompt / PowerShell / bash).
2. Clone the repository:

   ```bash
   git clone https://github.com/Antot-12/Neon-Snake.git
   ```

3. Go into the project folder:

   ```bash
   cd Neon-Snake
   ```

4. You are ready to run it (see [How to Run Locally](#how-to-run-locally)).

---

### Option 2: Download ZIP

If you don’t want to use Git:

1. Go to the GitHub repository:
   `https://github.com/Antot-12/Neon-Snake`
2. Click **Code ➜ Download ZIP**.
3. Unzip the downloaded archive.
4. Open the unzipped folder in your file explorer.
5. Continue with [How to Run Locally](#how-to-run-locally).

---

### How to Run Locally

There are two simple ways:

#### A) Easiest: Open `index.html` directly

1. Locate `index.html` inside the `Neon-Snake` folder.
2. Double-click it.
3. It should open in your default browser.
4. Start playing.

> Note: Some browsers restrict local `file://` access. If sounds or some features don’t behave as expected, use a local web server instead.

---

## Project Structure


```text
Neon-Snake/
├── index.html                 # Main HTML entry point
├── style.css                  # Game UI and visual style
├── script.js                  # Game logic and behavior
├── README.md                  # This documentation
└── imgs/
    └── language-toggle.png  
```
 
---

## File Responsibilities

### `index.html`

* Defines the **structure** of the game:

  * Game title + header
  * Stats (Score, Best, Time)
  * Canvas (`<canvas id="gameCanvas">`) where Snake is drawn
  * Overlay for **Game Over** message and final stats
  * Control buttons:

    * Start / Pause
    * Restart
    * Speed
    * Sound
  * Language and Mode selectors (EN/UA, Classic/Portal)
  * Mobile controls (directional buttons)
  * Info text for keyboard shortcuts
* Links to:

  * `style.css` for styling
  * `Tone.js` (via CDN) for synthesized audio
  * `script.js` for game logic

### `style.css`

Responsible for all **visuals**:

* Background gradients and neon look
* Layout (header, stats, canvas, controls)
* Glow effects, borders, and shadows
* Styling of:

  * Stats row
  * Game frame and canvas
  * Game Over overlay box
  * Buttons (controls + mobile)
  * Info text
* Responsive design:

  * Adjusts sizes and layout for smaller screens
  * Shows mobile on-screen controls on smaller widths

### `script.js`

This is the **core logic** of the game, handling:

* Game state (snake, food, score, time, mode, language, etc.)
* Rendering the snake and food onto the canvas
* Updating the game each tick
* Keyboard and touch/mouse input
* Sounds via Tone.js
* Saving and loading settings from `localStorage`
* Translations and UI text updates

High-level responsibilities inside `script.js`:

* **State object** (`state`)
  Holds all the dynamic values:

  * Snake position and length
  * Direction and nextDirection
  * Food position and type (normal/golden)
  * Current mode (classic/portal)
  * Current speed mode (slow/normal/fast)
  * Current language (en/ua)
  * Score, bestScore, elapsedTimeMs
  * applesEaten
  * Boolean flags: `isRunning`, `isGameOver`
  * soundEnabled
  * stepInterval (time between game updates)

* **Translations object** (`translations`)
  Holds UI text for English and Ukrainian.

* **Initialization functions**

  * `loadSettings()` - read saved settings from `localStorage`
  * `applyLanguage()` - update all UI labels based on selected language
  * `resetGameState()` - prepare a new game

* **Game loop & drawing**

  * `gameLoop()` - called via `requestAnimationFrame`, manages timing and calls:

    * `update()` - move snake, eat food, handle collisions
    * `draw()` - redraw the entire scene
  * `drawBackground()`, `drawGrid()`, `drawFood()`, `drawSnake()` - separate drawing helpers

* **Input handling**

  * `handleKeyDown()` - WASD, Arrow keys, Space (Pause), R (Restart)
  * touch swipe detection on canvas
  * on-screen mobile buttons with `data-dir` attributes

* **Mode & speed**

  * `toggleMode()` - switch between Classic and Portal
  * `changeSpeed()` - cycle between slow/normal/fast, update step interval

* **Sound**

  * `ensureAudioContext()`, `playEatSound()`, `playGameOverSound()`, `playClickSound()` - use Tone.js for synthesized sounds

* **Translations & UI updates**

  * `setLanguage()` and `toggleLanguage()` - manage current language and update text

---

## How the Game Works

### Game State

The main game data lives in a `state` object, for example:

* `state.snake`: array of `{ x, y }` tiles from tail to head.
* `state.snakeMaxLength`: how many segments the snake should have.
* `state.direction`: current movement direction.
* `state.nextDirection`: direction requested by player (applied at next step).
* `state.food`: `{ x, y }` tile where the food is.
* `state.foodType`: `"normal"` or `"golden"`.
* `state.score`: current score.
* `state.bestScore`: best score saved in `localStorage`.
* `state.elapsedTimeMs`: elapsed time in milliseconds.
* `state.applesEaten`: number of apples eaten in the current run.
* `state.currentMode`: `"classic"` or `"portal"`.
* `state.speedMode`: `"slow" | "normal" | "fast"`.
* `state.currentLanguage`: `"en"` or `"ua"`.
* `state.soundEnabled`: `true` or `false`.

### Game Loop & Timing

The game uses `window.requestAnimationFrame(gameLoop)` for smooth animation.

Inside `gameLoop(timestamp)`:

1. Compute `delta` (time since previous frame).
2. If the game is **running** and **not over**:

   * Add `delta` to an `accumulator`.
   * Add `delta` to `state.elapsedTimeMs` and update the time display.
   * While `accumulator >= state.stepInterval`:

     * Call `update()` (one logical "step" of the game).
     * Reduce `accumulator` by `state.stepInterval`.
3. Call `draw()` to render the current state.

This means the game speed is tied to `state.stepInterval`, not FPS.

### Classic Mode vs Portal Mode

`state.currentMode` can be:

* `classic`:

  * If the snake moves beyond the canvas border → **Game Over**.
* `portal`:

  * If the snake leaves one edge, it appears on the opposite edge (wrap-around).

The mode is toggled via the Mode selector in the header.

### Speed Modes

Speed settings are abstracted via `speedModes`:

```js
const speedModes = {
  slow: 8,
  normal: 11,
  fast: 14
};
```

These values are frames per second; they are converted to a `stepInterval`:

```js
state.stepInterval = 1000 / fps;
```

The speed is cycled in order: `normal → fast → slow → normal`.

### Controls

#### Keyboard

* **Movement**

  * `W` / `ArrowUp` - move up
  * `S` / `ArrowDown` - move down
  * `A` / `ArrowLeft` - move left
  * `D` / `ArrowRight` - move right
* **Game control**

  * `Space` - Start / Pause
  * `R` - Restart

The game ignores direct 180° turns (no instant reversing into your own body).

#### Mouse / Touch UI

* **Buttons**

  * `Start` / `Pause` button - toggles running state.
  * `Restart` - resets the game state.
  * `Speed` - cycles speed modes.
  * `Sound` - toggles sound on/off.
  * Mode selector - toggles Classic / Portal.
  * Language selector - toggles EN / UA.

* **On-screen mobile D-pad**

  * Arrow buttons for up / down / left / right, useful on touch devices.

* **Canvas swipes**

  * Swiping on the canvas also changes direction:

    * Swipe up → move up
    * Swipe down → move down
    * Swipe left → move left
    * Swipe right → move right

### Sounds (Tone.js)

The game uses **Tone.js from a CDN**:

```html
<script src="https://unpkg.com/tone@latest/build/Tone.js"></script>
```

No audio files are required. Instead it uses a synthesized `Tone.Synth`:

* `playEatSound()` - short high note when eating food.
* `playGameOverSound()` - lower note when game ends.
* `playClickSound()` - small click when toggling options.

These functions:

* Ensure Tone’s audio context is started (needed on user interaction).
* Respect `state.soundEnabled` so you can mute the game.

### Saved Settings (localStorage)

The following keys are used:

* `snakeBestScore` - best score (integer).
* `snakeLanguage` - `"en"` or `"ua"`.
* `snakeMode` - `"classic"` or `"portal"`.
* `snakeSpeedMode` - `"slow" | "normal" | "fast"`.
* `snakeSound` - `"on"` or `"off"`.

On startup, `loadSettings()` reads these values and applies them.
On certain actions (score update, toggling mode/language/speed/sound), the values are updated.

---

### How Translations Work in Code

In `script.js`, all UI texts are defined in a `translations` object:

```js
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
```

The function `applyLanguage()`:

* Reads the current language from `state.currentLanguage`.
* Retrieves the corresponding object: `const t = translations[state.currentLanguage];`
* Updates all UI texts:

  * Button labels
  * Stats labels (Score, Best, Time)
  * Game Over overlay text
  * Info text at the bottom
  * Speed and sound buttons
  * Mode label

When you click the language selector, `toggleLanguage()` switches between `"en"` and `"ua"` and stores it in `localStorage`.

---

### Adding a New Language

To add, for example, **Polish** (`pl`):

1. Extend the `translations` object:

   ```js
   const translations = {
     en: { ... },
     ua: { ... },
     pl: {
       start: "Start",
       pause: "Pauza",
       restart: "Restart",
       score: "Wynik",
       best: "Rekord",
       time: "Czas",
       gameOver: "Koniec gry",
       pressRestart: "Naciśnij R lub przycisk Restart",
       info: "Ruch: WASD lub Strzałki · Pauza: Spacja · Restart: R",
       classicMode: "Tryb klasyczny",
       portalMode: "Tryb portalowy",
       speed: "Prędkość",
       speedNormal: "Normalna",
       speedFast: "Szybka",
       speedSlow: "Wolna",
       soundOn: "Dźwięk: Wł",
       soundOff: "Dźwięk: Wył",
       apples: "Jabłka",
       modeLabel: "Tryb"
     }
   };
   ```

2. Decide how to toggle languages:

   * Keep cycling only EN/UA (change code manually when needed), or
   * Change `toggleLanguage()` to cycle among `["en", "ua", "pl"]`.

3. Update the language selector UI:

   * For example, show `"EN"`, `"UA"`, `"PL"` or use a dropdown.

---

## Customizing the Game

Here are some common things you might want to modify:

* **Grid size**

  * Controlled by `tileCount` in `script.js`.
  * Larger value → more but smaller tiles.

* **Snake appearance**

  * Change colors in `style.css` (`--snake`, `--snake-head`).
  * Modify how body segments are drawn in `drawSnake()`.

* **Food behavior**

  * Adjust golden food chance in `placeFood()`:

    ```js
    state.foodType = Math.random() < 0.15 ? "golden" : "normal";
    ```
  * Change scores in `update()` when food is eaten.

* **Difficulty**

  * Change values in `speedModes` (slow, normal, fast).
  * Add new game modes or obstacles inside `update()`.

* **Sounds**

  * Change Tone.js synth parameters in `ensureAudioContext()`.
  * Use different note pitches in the `play*Sound` functions.

---
