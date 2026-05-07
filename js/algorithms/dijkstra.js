/**
 * Dijkstra's Algorithm — explores nodes uniformly outward by distance.
 * Pure function: no DOM manipulation, only grid data.
 */
import { getNeighbors } from '../utils/gridHelpers.js';

/**
 * Run Dijkstra's on the grid.
 * @param {Object[][]} grid
 * @param {Object} startNode
 * @param {Object} finishNode
 * @returns {Object[]} visitedNodesInOrder
 */
export function dijkstra(grid, startNode, finishNode) {
  const visitedInOrder = [];
  startNode.distance = 0;
  const unvisited = getAllNodes(grid);

  while (unvisited.length) {
    sortByDistance(unvisited);
    const closest = unvisited.shift();

    // Skip walls
    if (closest.isWall) continue;

    // If the closest node is at infinity, we're trapped
    if (closest.distance === Infinity) return visitedInOrder;

    closest.isVisited = true;
    visitedInOrder.push(closest);

    // Found the target
    if (closest === finishNode) return visitedInOrder;

    // Update neighbors
    const neighbors = getNeighbors(closest, grid);
    for (const neighbor of neighbors) {
      if (!neighbor.isVisited && !neighbor.isWall) {
        const newDist = closest.distance + neighbor.weight;
        if (newDist < neighbor.distance) {
          neighbor.distance = newDist;
          neighbor.previousNode = closest;
        }
      }
    }
  }

  return visitedInOrder;
}

/** @param {Object[][]} grid */
function getAllNodes(grid) {
  const nodes = [];
  for (const row of grid) {
    for (const node of row) {
      nodes.push(node);
    }
  }
  return nodes;
}

/** @param {Object[]} nodes */
function sortByDistance(nodes) {
  nodes.sort((a, b) => a.distance - b.distance);
}
