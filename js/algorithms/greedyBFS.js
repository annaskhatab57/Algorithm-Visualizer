/**
 * Greedy Best-First Search — uses heuristic only (Manhattan distance).
 * Very fast but NOT guaranteed to find the shortest path.
 * Pure function: no DOM manipulation, only grid data.
 */
import { getNeighbors } from '../utils/gridHelpers.js';

/**
 * Run Greedy Best-First Search on the grid.
 * @param {Object[][]} grid
 * @param {Object} startNode
 * @param {Object} finishNode
 * @returns {Object[]} visitedNodesInOrder
 */
export function greedyBFS(grid, startNode, finishNode) {
  const visitedInOrder = [];
  const openSet = [];
  const closedSet = new Set();

  startNode.heuristic = manhattanDistance(startNode, finishNode);
  openSet.push(startNode);

  while (openSet.length > 0) {
    // Sort by heuristic only (greedy)
    openSet.sort((a, b) => a.heuristic - b.heuristic);
    const current = openSet.shift();

    // Skip walls
    if (current.isWall) continue;

    const key = nodeKey(current);
    if (closedSet.has(key)) continue;

    closedSet.add(key);
    current.isVisited = true;
    visitedInOrder.push(current);

    // Found the target
    if (current === finishNode) return visitedInOrder;

    // Explore neighbors
    const neighbors = getNeighbors(current, grid);
    for (const neighbor of neighbors) {
      if (closedSet.has(nodeKey(neighbor)) || neighbor.isWall) continue;

      if (!openSet.includes(neighbor)) {
        neighbor.heuristic = manhattanDistance(neighbor, finishNode);
        neighbor.previousNode = current;
        openSet.push(neighbor);
      }
    }
  }

  return visitedInOrder;
}

/**
 * Manhattan distance heuristic.
 * @param {Object} a
 * @param {Object} b
 * @returns {number}
 */
function manhattanDistance(a, b) {
  return Math.abs(a.row - b.row) + Math.abs(a.col - b.col);
}

/** @param {Object} node */
function nodeKey(node) {
  return `${node.row}-${node.col}`;
}
