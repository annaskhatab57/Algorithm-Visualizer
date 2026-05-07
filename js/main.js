/**
 * Main entry point — initializes the Algorithm Visualizer application.
 */
import { appState, clearTimeouts } from './state.js';
import { initializeGrid } from './utils/gridHelpers.js';
import { renderHeader } from './components/header.js';
import { renderControls, renderStatsBar } from './components/controls.js';
import { renderGrid, visualize, clearBoard, clearPath, generateMaze, refreshGrid } from './components/grid.js';
import { initSortingVisualizer } from './components/sortingVisualizer.js';

/** Track which tab is active */
let activeTab = 'pathfinding';
/** Track if sorting visualizer has been initialized */
let sortingInitialized = false;

function init() {
  // Render header
  const header = document.getElementById('header');
  if (header) renderHeader(header);

  // Initialize grid data
  initializeGrid();

  // Grab grid container
  const gridContainer = document.getElementById('grid-container');

  // Render controls with callbacks
  const controls = document.getElementById('controls');
  if (controls) {
    renderControls(controls, {
      onVisualize: () => visualize(),
      onClearBoard: () => clearBoard(),
      onClearPath: () => clearPath(),
      onGenerateMaze: (type) => generateMaze(type),
    });

    // Render initial stats bar (zeros) + legend
    renderStatsBar(controls);
  }

  // Render the grid
  if (gridContainer) renderGrid(gridContainer);

  // Handle window resize
  let resizeTimeout;
  window.addEventListener('resize', () => {
    clearTimeout(resizeTimeout);
    resizeTimeout = setTimeout(() => {
      if (!appState.isRunning && activeTab === 'pathfinding') {
        renderGrid(gridContainer);
      }
    }, 300);
  });

  // Setup tab navigation
  setupTabs();

  console.log(
    '%c🧮 Algorithm Visualizer loaded!',
    'color: #00d2ff; font-weight: bold; font-size: 14px;'
  );
}

/**
 * Setup tab switching between Pathfinding and Sorting sections.
 */
function setupTabs() {
  const tabBtns = document.querySelectorAll('.tab-btn');
  const pathSection = document.getElementById('pathfinding-section');
  const sortSection = document.getElementById('sorting-section');

  tabBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      const tab = btn.dataset.tab;
      if (tab === activeTab) return;

      // Stop any running animations
      if (appState.isRunning) {
        clearTimeouts();
        appState.isRunning = false;
      }

      // Update active tab styling
      tabBtns.forEach(b => b.classList.remove('tab-btn--active'));
      btn.classList.add('tab-btn--active');

      // Show/hide sections
      if (tab === 'pathfinding') {
        pathSection.classList.add('section--active');
        sortSection.classList.remove('section--active');
      } else {
        pathSection.classList.remove('section--active');
        sortSection.classList.add('section--active');

        // Lazy-init sorting visualizer on first visit
        if (!sortingInitialized) {
          initSortingVisualizer(sortSection);
          sortingInitialized = true;
        }
      }

      activeTab = tab;
    });
  });
}

// Boot when DOM is ready
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init);
} else {
  init();
}
