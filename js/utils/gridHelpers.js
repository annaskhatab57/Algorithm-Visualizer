/**
 * Grid initialization and manipulation helpers.
 */
import { appState } from '../state.js';

/**
 * Create a fresh node object.
 * @param {number} row
 * @param {number} col
 * @returns {Object}
 */
export function createNode(row, col) {
  const { startPos, finishPos } = appState;
  return {
    row,
    col,
    isStart: row === startPos.row && col === startPos.col,
    isFinish: row === finishPos.row && col === finishPos.col,
    isWall: false,
    isVisited: false,
    distance: Infinity,
    heuristic: 0,
    fScore: Infinity,
    previousNode: null,
    weight: 1,
  };
}

/**
 * Build a fresh 2D grid and store it in appState.
 * @returns {Object[][]}
 */
export function initializeGrid() {
  const grid = [];
  for (let r = 0; r < appState.numRows; r++) {
    const row = [];
    for (let c = 0; c < appState.numCols; c++) {
      row.push(createNode(r, c));
    }
    grid.push(row);
  }
  appState.grid = grid;
  return grid;
}

/**
 * Reset algorithm state (visited, distance, path) but keep walls.
 */
export function resetGridKeepWalls() {
  const { grid, startPos, finishPos } = appState;
  for (const row of grid) {
    for (const node of row) {
      node.isVisited = false;
      node.distance = Infinity;
      node.heuristic = 0;
      node.fScore = Infinity;
      node.previousNode = null;
      node.isStart = node.row === startPos.row && node.col === startPos.col;
      node.isFinish = node.row === finishPos.row && node.col === finishPos.col;
    }
  }
}

/**
 * Fully clear the grid — remove walls and algorithm state.
 */
export function clearGrid() {
  const { grid, startPos, finishPos } = appState;
  for (const row of grid) {
    for (const node of row) {
      node.isWall = false;
      node.isVisited = false;
      node.distance = Infinity;
      node.heuristic = 0;
      node.fScore = Infinity;
      node.previousNode = null;
      node.isStart = node.row === startPos.row && node.col === startPos.col;
      node.isFinish = node.row === finishPos.row && node.col === finishPos.col;
    }
  }
}

/**
 * Get the valid (non-wall, in-bounds) neighbors of a node.
 * @param {Object} node
 * @param {Object[][]} grid
 * @returns {Object[]}
 */
export function getNeighbors(node, grid) {
  const neighbors = [];
  const { row, col } = node;
  const rows = grid.length;
  const cols = grid[0].length;
  if (row > 0) neighbors.push(grid[row - 1][col]);
  if (row < rows - 1) neighbors.push(grid[row + 1][col]);
  if (col > 0) neighbors.push(grid[row][col - 1]);
  if (col < cols - 1) neighbors.push(grid[row][col + 1]);
  return neighbors;
}

/**
 * Trace back from the finish node to build the shortest path array.
 * @param {Object} finishNode
 * @returns {Object[]}
 */
export function getShortestPath(finishNode) {
  const path = [];
  let current = finishNode;
  while (current !== null) {
    path.unshift(current);
    current = current.previousNode;
  }
  return path;
}
