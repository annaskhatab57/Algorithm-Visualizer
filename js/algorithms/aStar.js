/**
 * A* Search Algorithm — informed search using Manhattan distance heuristic.
 * Pure function: no DOM manipulation, only grid data.
 */
import { getNeighbors } from '../utils/gridHelpers.js';

/**
 * Run A* on the grid.
 * @param {Object[][]} grid
 * @param {Object} startNode
 * @param {Object} finishNode
 * @returns {Object[]} visitedNodesInOrder
 */
export function aStar(grid, startNode, finishNode) {
  const visitedInOrder = [];
  const openSet = [];
  const closedSet = new Set();

  startNode.distance = 0; // gScore
  startNode.heuristic = manhattanDistance(startNode, finishNode);
  startNode.fScore = startNode.distance + startNode.heuristic;
  openSet.push(startNode);

  while (openSet.length > 0) {
    // Sort by fScore, break ties with heuristic
    openSet.sort((a, b) => a.fScore - b.fScore || a.heuristic - b.heuristic);
    const current = openSet.shift();

    // Skip walls
    if (current.isWall) continue;

    // Skip if already processed
    if (closedSet.has(nodeKey(current))) continue;

    closedSet.add(nodeKey(current));
    current.isVisited = true;
    visitedInOrder.push(current);

    // Found the target
    if (current === finishNode) return visitedInOrder;

    // Explore neighbors
    const neighbors = getNeighbors(current, grid);
    for (const neighbor of neighbors) {
      if (closedSet.has(nodeKey(neighbor)) || neighbor.isWall) continue;

      const tentativeG = current.distance + neighbor.weight;
      if (tentativeG < neighbor.distance) {
        neighbor.distance = tentativeG;
        neighbor.heuristic = manhattanDistance(neighbor, finishNode);
        neighbor.fScore = neighbor.distance + neighbor.heuristic;
        neighbor.previousNode = current;

        // Add to open set if not already there
        if (!openSet.includes(neighbor)) {
          openSet.push(neighbor);
        }
      }
    }
  }

  return visitedInOrder;
}

/**
 * Manhattan distance heuristic (admissible for grid with unit costs).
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
