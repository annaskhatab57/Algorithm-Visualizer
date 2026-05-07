/**
 * Breadth-First Search — explores nodes layer by layer.
 * Guarantees shortest path on unweighted graphs.
 * Pure function: no DOM manipulation, only grid data.
 */
import { getNeighbors } from '../utils/gridHelpers.js';

/**
 * Run BFS on the grid.
 * @param {Object[][]} grid
 * @param {Object} startNode
 * @param {Object} finishNode
 * @returns {Object[]} visitedNodesInOrder
 */
export function bfs(grid, startNode, finishNode) {
  const visitedInOrder = [];
  const queue = [startNode];
  startNode.isVisited = true;
  startNode.distance = 0;

  while (queue.length > 0) {
    const current = queue.shift();

    // Skip walls
    if (current.isWall) continue;

    visitedInOrder.push(current);

    // Found the target
    if (current === finishNode) return visitedInOrder;

    // Explore neighbors
    const neighbors = getNeighbors(current, grid);
    for (const neighbor of neighbors) {
      if (!neighbor.isVisited && !neighbor.isWall) {
        neighbor.isVisited = true;
        neighbor.distance = current.distance + 1;
        neighbor.previousNode = current;
        queue.push(neighbor);
      }
    }
  }

  return visitedInOrder;
}
