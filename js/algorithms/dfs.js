/**
 * Depth-First Search — explores one branch fully before backtracking.
 * Does NOT guarantee the shortest path.
 * Pure function: no DOM manipulation, only grid data.
 */
import { getNeighbors } from '../utils/gridHelpers.js';

/**
 * Run DFS on the grid.
 * @param {Object[][]} grid
 * @param {Object} startNode
 * @param {Object} finishNode
 * @returns {Object[]} visitedNodesInOrder
 */
export function dfs(grid, startNode, finishNode) {
  const visitedInOrder = [];
  const stack = [startNode];

  while (stack.length > 0) {
    const current = stack.pop();

    // Skip walls or already visited
    if (current.isWall || current.isVisited) continue;

    current.isVisited = true;
    visitedInOrder.push(current);

    // Found the target
    if (current === finishNode) return visitedInOrder;

    // Push neighbors onto stack (reversed order for consistent exploration)
    const neighbors = getNeighbors(current, grid);
    for (let i = neighbors.length - 1; i >= 0; i--) {
      const neighbor = neighbors[i];
      if (!neighbor.isVisited && !neighbor.isWall) {
        neighbor.previousNode = current;
        stack.push(neighbor);
      }
    }
  }

  return visitedInOrder;
}
