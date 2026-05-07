/**
 * Grid component — renders the 2D grid, handles mouse interactions, runs animation.
 */
import { appState, clearTimeouts, showToast } from '../state.js';
import { resetGridKeepWalls, clearGrid, getShortestPath } from '../utils/gridHelpers.js';
import { createNodeElement, getNodeElement, updateNodeClasses, clearNodeVisualization } from './node.js';
import { setControlsEnabled, renderStatsBar } from './controls.js';
import { dijkstra } from '../algorithms/dijkstra.js';
import { aStar } from '../algorithms/aStar.js';
import { bfs } from '../algorithms/bfs.js';
import { dfs } from '../algorithms/dfs.js';
import { greedyBFS } from '../algorithms/greedyBFS.js';
import { recursiveDivisionMaze, randomMaze } from '../algorithms/mazeGenerators.js';

/** @type {HTMLElement} */
let gridContainer;

/**
 * Render the grid into the container.
 * @param {HTMLElement} container
 */
export function renderGrid(container) {
  gridContainer = container;
  const { grid, numCols } = appState;

  // Calculate node size to fit the viewport
  const availW = window.innerWidth - 40;
  const availH = window.innerHeight - 220;
  const nodeSize = Math.floor(Math.min(availW / numCols, availH / appState.numRows));
  const clampedSize = Math.max(12, Math.min(nodeSize, 30));

  gridContainer.style.gridTemplateColumns = `repeat(${numCols}, ${clampedSize}px)`;
  gridContainer.style.gridTemplateRows = `repeat(${appState.numRows}, ${clampedSize}px)`;
  gridContainer.innerHTML = '';

  for (const row of grid) {
    for (const node of row) {
      const el = createNodeElement(node);
      gridContainer.appendChild(el);
    }
  }

  setupMouseHandlers();
}

/**
 * Refresh the entire grid DOM to match data state.
 */
export function refreshGrid() {
  const { grid } = appState;
  for (const row of grid) {
    for (const node of row) {
      const el = getNodeElement(node.row, node.col);
      if (el) updateNodeClasses(el, node);
    }
  }
}

/**
 * Set up mouse event delegation for wall painting and node dragging.
 */
function setupMouseHandlers() {
  const mouse = appState.mouse;

  gridContainer.addEventListener('mousedown', (e) => {
    if (appState.isRunning) return;
    e.preventDefault();
    const el = /** @type {HTMLElement} */ (e.target);
    if (!el.classList.contains('node')) return;

    const row = Number(el.dataset.row);
    const col = Number(el.dataset.col);
    const node = appState.grid[row][col];
    mouse.isPressed = true;

    if (node.isStart) {
      mouse.isDraggingStart = true;
    } else if (node.isFinish) {
      mouse.isDraggingFinish = true;
    } else {
      // Toggle wall — if current cell is wall, we're erasing; otherwise painting
      mouse.isAddingWall = !node.isWall;
      toggleWall(node, el);
    }
  });

  gridContainer.addEventListener('mouseenter', (e) => {
    if (!mouse.isPressed || appState.isRunning) return;
    const el = /** @type {HTMLElement} */ (e.target);
    if (!el.classList.contains('node')) return;

    const row = Number(el.dataset.row);
    const col = Number(el.dataset.col);
    const node = appState.grid[row][col];

    if (mouse.isDraggingStart) {
      moveSpecialNode('start', row, col);
    } else if (mouse.isDraggingFinish) {
      moveSpecialNode('finish', row, col);
    } else {
      if (node.isStart || node.isFinish) return;
      node.isWall = mouse.isAddingWall;
      updateNodeClasses(el, node);
    }
  }, true);

  document.addEventListener('mouseup', () => {
    mouse.isPressed = false;
    mouse.isDraggingStart = false;
    mouse.isDraggingFinish = false;
  });

  // Prevent context menu on grid
  gridContainer.addEventListener('contextmenu', (e) => e.preventDefault());

  // Touch support
  gridContainer.addEventListener('touchstart', handleTouch, { passive: false });
  gridContainer.addEventListener('touchmove', handleTouch, { passive: false });
  gridContainer.addEventListener('touchend', () => {
    mouse.isPressed = false;
    mouse.isDraggingStart = false;
    mouse.isDraggingFinish = false;
  });
}

/** Convert touch events to mouse-like behavior */
function handleTouch(e) {
  e.preventDefault();
  const touch = e.touches[0];
  const el = /** @type {HTMLElement} */ (document.elementFromPoint(touch.clientX, touch.clientY));
  if (!el || !el.classList.contains('node')) return;

  if (e.type === 'touchstart') {
    const row = Number(el.dataset.row);
    const col = Number(el.dataset.col);
    const node = appState.grid[row][col];
    appState.mouse.isPressed = true;
    if (node.isStart) appState.mouse.isDraggingStart = true;
    else if (node.isFinish) appState.mouse.isDraggingFinish = true;
    else {
      appState.mouse.isAddingWall = !node.isWall;
      toggleWall(node, el);
    }
  } else if (e.type === 'touchmove') {
    const row = Number(el.dataset.row);
    const col = Number(el.dataset.col);
    const node = appState.grid[row][col];
    if (appState.mouse.isDraggingStart) moveSpecialNode('start', row, col);
    else if (appState.mouse.isDraggingFinish) moveSpecialNode('finish', row, col);
    else if (!node.isStart && !node.isFinish) {
      node.isWall = appState.mouse.isAddingWall;
      updateNodeClasses(el, node);
    }
  }
}

/**
 * Toggle a wall on a node.
 */
function toggleWall(node, el) {
  if (node.isStart || node.isFinish) return;
  node.isWall = appState.mouse.isAddingWall;
  updateNodeClasses(el, node);
}

/**
 * Move start or finish node to a new position.
 * @param {'start'|'finish'} type
 * @param {number} newRow
 * @param {number} newCol
 */
function moveSpecialNode(type, newRow, newCol) {
  const newNode = appState.grid[newRow][newCol];
  if (newNode.isWall || newNode.isStart || newNode.isFinish) return;

  const posKey = type === 'start' ? 'startPos' : 'finishPos';
  const oldPos = appState[posKey];
  const oldNode = appState.grid[oldPos.row][oldPos.col];

  // Clear old
  if (type === 'start') oldNode.isStart = false;
  else oldNode.isFinish = false;
  const oldEl = getNodeElement(oldPos.row, oldPos.col);
  if (oldEl) updateNodeClasses(oldEl, oldNode);

  // Set new
  if (type === 'start') newNode.isStart = true;
  else newNode.isFinish = true;
  appState[posKey] = { row: newRow, col: newCol };
  const newEl = getNodeElement(newRow, newCol);
  if (newEl) updateNodeClasses(newEl, newNode);
}

// ─── Visualization ───────────────────────────────────────────────

/**
 * Run the selected algorithm and animate the result.
 */
export function visualize() {
  if (appState.isRunning) return;

  // Clear previous visualization
  clearVisualization();
  resetGridKeepWalls();

  const { grid, startPos, finishPos, selectedAlgorithm, animationSpeed } = appState;
  const startNode = grid[startPos.row][startPos.col];
  const finishNode = grid[finishPos.row][finishPos.col];

  // Run algorithm
  const t0 = performance.now();
  let visitedInOrder;
  switch (selectedAlgorithm) {
    case 'aStar':      visitedInOrder = aStar(grid, startNode, finishNode); break;
    case 'bfs':        visitedInOrder = bfs(grid, startNode, finishNode); break;
    case 'dfs':        visitedInOrder = dfs(grid, startNode, finishNode); break;
    case 'greedyBFS':  visitedInOrder = greedyBFS(grid, startNode, finishNode); break;
    default:           visitedInOrder = dijkstra(grid, startNode, finishNode); break;
  }
  const t1 = performance.now();

  // Get shortest path
  const shortestPath = getShortestPath(finishNode);
  const hasPath = shortestPath.length > 1 && shortestPath[shortestPath.length - 1].isFinish;

  // Update stats
  appState.stats.visitedCount = visitedInOrder.length;
  appState.stats.pathLength = hasPath ? shortestPath.length : 0;
  appState.stats.timeTaken = Math.round(t1 - t0);

  // Animate
  appState.isRunning = true;
  setControlsEnabled(true);
  animateVisited(visitedInOrder, shortestPath, animationSpeed, hasPath);
}

/**
 * Animate visited nodes one by one, then animate the path.
 */
function animateVisited(visited, path, speed, hasPath) {
  for (let i = 0; i <= visited.length; i++) {
    const tid = setTimeout(() => {
      if (i === visited.length) {
        // Done visiting — animate path
        if (hasPath) {
          animatePath(path, speed);
        } else {
          finishVisualization();
          showToast('No path found! The target is unreachable.', 3000);
        }
        return;
      }
      const node = visited[i];
      if (node.isStart || node.isFinish) return;
      const el = getNodeElement(node.row, node.col);
      if (el) {
        el.classList.remove('node-wall');
        el.classList.add('node-visited');
      }
    }, speed * i);
    appState.timeoutIds.push(tid);
  }
}

/**
 * Animate the shortest path nodes.
 */
function animatePath(path, speed) {
  const pathSpeed = Math.max(speed * 3, 30);
  for (let i = 0; i < path.length; i++) {
    const tid = setTimeout(() => {
      const node = path[i];
      if (node.isStart || node.isFinish) {
        if (i === path.length - 1) finishVisualization();
        return;
      }
      const el = getNodeElement(node.row, node.col);
      if (el) {
        el.classList.remove('node-visited');
        el.classList.add('node-shortest-path');
      }
      if (i === path.length - 1) finishVisualization();
    }, pathSpeed * i);
    appState.timeoutIds.push(tid);
  }
}

/**
 * Called when visualization is complete.
 */
function finishVisualization() {
  appState.isRunning = false;
  setControlsEnabled(false);
  const controls = document.getElementById('controls');
  if (controls) renderStatsBar(controls);
}

// ─── Clear Functions ─────────────────────────────────────────────

/**
 * Remove visited/path CSS classes from all nodes.
 */
export function clearVisualization() {
  clearTimeouts();
  appState.isRunning = false;
  setControlsEnabled(false);
  const nodes = gridContainer.querySelectorAll('.node');
  nodes.forEach((el) => clearNodeVisualization(el));
}

/**
 * Clear the entire board (walls + visualization).
 */
export function clearBoard() {
  clearVisualization();
  clearGrid();
  refreshGrid();
  showToast('Board cleared');
}

/**
 * Clear only the path/visited visualization, keep walls.
 */
export function clearPath() {
  clearVisualization();
  resetGridKeepWalls();
  refreshGrid();
}

// ─── Maze Generation ─────────────────────────────────────────────

/**
 * Generate and animate a maze.
 * @param {'recursive'|'random'} type
 */
export function generateMaze(type) {
  if (appState.isRunning) return;

  // Clear board first
  clearVisualization();
  clearGrid();
  refreshGrid();

  const { grid, startPos, finishPos, animationSpeed } = appState;
  let walls;
  if (type === 'recursive') {
    walls = recursiveDivisionMaze(grid, startPos, finishPos);
  } else {
    walls = randomMaze(grid, startPos, finishPos, 0.3);
  }

  // Animate wall placement
  appState.isRunning = true;
  setControlsEnabled(true);
  const wallSpeed = Math.max(Math.floor(animationSpeed / 2), 3);

  for (let i = 0; i < walls.length; i++) {
    const tid = setTimeout(() => {
      const node = walls[i];
      node.isWall = true;
      const el = getNodeElement(node.row, node.col);
      if (el) {
        el.classList.add('node-wall');
        el.style.animation = 'none';
        // Force reflow
        el.offsetHeight;
        el.style.animation = '';
      }
      if (i === walls.length - 1) {
        appState.isRunning = false;
        setControlsEnabled(false);
        showToast(`${type === 'recursive' ? 'Recursive Division' : 'Random'} maze generated`);
      }
    }, wallSpeed * i);
    appState.timeoutIds.push(tid);
  }
}
