/**
 * Central application state for the Pathfinding Visualizer.
 * Single source of truth — all components read/write through this module.
 */

export const appState = {
  /** @type {Object[][]} 2D array of node objects */
  grid: [],

  numRows: 21,
  numCols: 51,

  startPos: { row: 10, col: 5 },
  finishPos: { row: 10, col: 45 },

  /** @type {'dijkstra'|'aStar'|'bfs'|'dfs'|'greedyBFS'} */
  selectedAlgorithm: 'dijkstra',

  /** Milliseconds between each animated step */
  animationSpeed: 8,

  /** True while an algorithm visualization is running */
  isRunning: false,

  /** Stores setTimeout IDs so we can cancel animations */
  timeoutIds: [],

  /** Mouse interaction state */
  mouse: {
    isPressed: false,
    isDraggingStart: false,
    isDraggingFinish: false,
    /** Whether we're adding walls (true) or removing them (false) */
    isAddingWall: true,
  },

  /** Stats from the last run */
  stats: {
    visitedCount: 0,
    pathLength: 0,
    timeTaken: 0,
  },
};

/**
 * Clear all pending animation timeouts.
 */
export function clearTimeouts() {
  for (const id of appState.timeoutIds) {
    clearTimeout(id);
  }
  appState.timeoutIds = [];
}

/**
 * Show a toast notification.
 * @param {string} message
 * @param {number} duration ms
 */
export function showToast(message, duration = 2000) {
  const existing = document.querySelector('.toast');
  if (existing) existing.remove();

  const toast = document.createElement('div');
  toast.className = 'toast';
  toast.textContent = message;
  document.body.appendChild(toast);

  setTimeout(() => {
    toast.classList.add('hiding');
    setTimeout(() => toast.remove(), 300);
  }, duration);
}
