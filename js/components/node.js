/**
 * Node component — creates and updates individual grid cell DOM elements.
 */

/**
 * Create a DOM element for a grid node.
 * @param {Object} node
 * @returns {HTMLDivElement}
 */
export function createNodeElement(node) {
  const el = document.createElement('div');
  el.className = 'node';
  el.id = `node-${node.row}-${node.col}`;
  el.dataset.row = String(node.row);
  el.dataset.col = String(node.col);

  if (node.isStart) el.classList.add('node-start');
  if (node.isFinish) el.classList.add('node-finish');
  if (node.isWall) el.classList.add('node-wall');

  return el;
}

/**
 * Get the DOM element for a node by row/col.
 * @param {number} row
 * @param {number} col
 * @returns {HTMLElement|null}
 */
export function getNodeElement(row, col) {
  return document.getElementById(`node-${row}-${col}`);
}

/**
 * Update a node element's CSS classes to reflect current state.
 * @param {HTMLElement} el
 * @param {Object} node
 */
export function updateNodeClasses(el, node) {
  // Preserve only base 'node' class
  el.className = 'node';
  if (node.isStart) el.classList.add('node-start');
  else if (node.isFinish) el.classList.add('node-finish');
  else if (node.isWall) el.classList.add('node-wall');
}

/**
 * Remove only visualization classes (visited, path) from a node element.
 * @param {HTMLElement} el
 */
export function clearNodeVisualization(el) {
  el.classList.remove('node-visited', 'node-shortest-path');
}
