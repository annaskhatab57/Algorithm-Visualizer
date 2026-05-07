/**
 * Header component — renders the app title bar.
 */

/**
 * Render the header into the given container.
 * @param {HTMLElement} container
 */
export function renderHeader(container) {
  container.innerHTML = `
    <h1 class="header-title">Algorithm Visualizer</h1>
    <span class="header-badge">Interactive</span>
  `;
}
