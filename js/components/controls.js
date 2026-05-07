/**
 * Controls component — algorithm selector, action buttons, speed slider, legend.
 */
import { appState } from '../state.js';

/**
 * Render the control bar.
 * @param {HTMLElement} container
 * @param {Object} callbacks - { onVisualize, onClearBoard, onClearPath, onGenerateMaze }
 */
export function renderControls(container, callbacks) {
  container.innerHTML = `
    <select id="algo-select" class="ctrl-select" aria-label="Select Algorithm">
      <option value="dijkstra">Dijkstra's Algorithm</option>
      <option value="aStar">A* Search</option>
      <option value="bfs">Breadth-First Search</option>
      <option value="dfs">Depth-First Search</option>
      <option value="greedyBFS">Greedy Best-First</option>
    </select>

    <button id="btn-visualize" class="ctrl-btn ctrl-btn--primary">
      ▶ Visualize
    </button>

    <div class="ctrl-divider"></div>

    <select id="maze-select" class="ctrl-select" aria-label="Maze Generator">
      <option value="" disabled selected>Generate Maze</option>
      <option value="recursive">Recursive Division</option>
      <option value="random">Random Scatter</option>
    </select>

    <div class="ctrl-divider"></div>

    <button id="btn-clear-path" class="ctrl-btn">Clear Path</button>
    <button id="btn-clear-board" class="ctrl-btn ctrl-btn--danger">Clear Board</button>

    <div class="ctrl-divider"></div>

    <div class="speed-group">
      <span class="speed-label">Speed</span>
      <input type="range" id="speed-slider" class="speed-slider"
             min="1" max="100" value="50" aria-label="Animation Speed" />
      <span id="speed-value" class="speed-value">Med</span>
    </div>
  `;

  // Wire up events
  const algoSelect = /** @type {HTMLSelectElement} */ (document.getElementById('algo-select'));
  const mazeSelect = /** @type {HTMLSelectElement} */ (document.getElementById('maze-select'));
  const speedSlider = /** @type {HTMLInputElement} */ (document.getElementById('speed-slider'));
  const speedValue = document.getElementById('speed-value');

  algoSelect.addEventListener('change', () => {
    appState.selectedAlgorithm = algoSelect.value;
  });

  document.getElementById('btn-visualize').addEventListener('click', callbacks.onVisualize);
  document.getElementById('btn-clear-board').addEventListener('click', callbacks.onClearBoard);
  document.getElementById('btn-clear-path').addEventListener('click', callbacks.onClearPath);

  mazeSelect.addEventListener('change', () => {
    const val = mazeSelect.value;
    if (val) {
      callbacks.onGenerateMaze(val);
      mazeSelect.selectedIndex = 0; // reset dropdown
    }
  });

  // Speed slider: maps 1-100 → animation delay (ms per step)
  // 1 = slowest (100ms), 100 = fastest (1ms)
  function updateSpeed() {
    const val = Number(speedSlider.value);
    // Exponential mapping: slow=100ms, med=10ms, fast=1ms
    const ms = Math.round(100 * Math.pow(0.955, val - 1));
    appState.animationSpeed = Math.max(1, ms);
    if (val <= 25) speedValue.textContent = 'Slow';
    else if (val <= 70) speedValue.textContent = 'Med';
    else speedValue.textContent = 'Fast';
  }
  speedSlider.addEventListener('input', updateSpeed);
  updateSpeed();
}

/**
 * Enable or disable control buttons during algorithm execution.
 * @param {boolean} running
 */
export function setControlsEnabled(running) {
  const ids = ['btn-visualize', 'btn-clear-board', 'btn-clear-path', 'algo-select', 'maze-select'];
  for (const id of ids) {
    const el = document.getElementById(id);
    if (el) el.disabled = running;
  }
  const btn = document.getElementById('btn-visualize');
  if (btn) btn.textContent = running ? '⏳ Running...' : '▶ Visualize';
}

/**
 * Render the stats bar below controls.
 * @param {HTMLElement} parent - element to insert after
 */
export function renderStatsBar(parent) {
  let statsBar = document.getElementById('stats-bar');
  if (!statsBar) {
    statsBar = document.createElement('div');
    statsBar.id = 'stats-bar';
    statsBar.className = 'stats-bar';
    parent.insertAdjacentElement('afterend', statsBar);
  }
  const s = appState.stats;
  statsBar.innerHTML = `
    <div class="stat-item">
      <span>Visited:</span>
      <span class="stat-value">${s.visitedCount}</span>
    </div>
    <div class="stat-item">
      <span>Path Length:</span>
      <span class="stat-value">${s.pathLength}</span>
    </div>
    <div class="stat-item">
      <span>Time:</span>
      <span class="stat-value">${s.timeTaken}ms</span>
    </div>
    <div class="legend">
      <div class="legend-item"><div class="legend-swatch" style="background:var(--green)"></div>Start</div>
      <div class="legend-item"><div class="legend-swatch" style="background:var(--red)"></div>End</div>
      <div class="legend-item"><div class="legend-swatch" style="background:#1a2240"></div>Wall</div>
      <div class="legend-item"><div class="legend-swatch" style="background:#4a2dd9"></div>Visited</div>
      <div class="legend-item"><div class="legend-swatch" style="background:var(--gold)"></div>Path</div>
    </div>
  `;
}
