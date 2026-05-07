/**
 * Sorting Visualizer component — bar chart visualization with user controls.
 */
import { appState, clearTimeouts, showToast } from '../state.js';
import { bubbleSort, selectionSort, insertionSort, mergeSort, quickSort } from '../algorithms/sortingAlgorithms.js';

/** @type {number[]} Current array */
let array = [];
/** @type {HTMLElement} */
let barsContainer;
/** @type {HTMLElement} */
let indexRow;
/** @type {boolean} */
let isSorting = false;
/** @type {'random'|'custom'} Track how the array was generated */
let arraySource = 'random';

/** Algorithm metadata for the info card */
const algoInfo = {
  bubbleSort:     { name: 'Bubble Sort',    time: 'O(n²)',      space: 'O(1)',     stable: 'Yes' },
  selectionSort:  { name: 'Selection Sort', time: 'O(n²)',      space: 'O(1)',     stable: 'No'  },
  insertionSort:  { name: 'Insertion Sort', time: 'O(n²)',      space: 'O(1)',     stable: 'Yes' },
  mergeSort:      { name: 'Merge Sort',     time: 'O(n log n)', space: 'O(n)',     stable: 'Yes' },
  quickSort:      { name: 'Quick Sort',     time: 'O(n log n)', space: 'O(log n)', stable: 'No'  },
};

/**
 * Initialize the sorting visualizer.
 * @param {HTMLElement} container - the #sorting-section element
 */
export function initSortingVisualizer(container) {
  container.innerHTML = `
    <div class="sorting-controls">
      <select id="sort-algo-select" class="ctrl-select" aria-label="Select Sorting Algorithm">
        <option value="bubbleSort">Bubble Sort</option>
        <option value="selectionSort">Selection Sort</option>
        <option value="insertionSort">Insertion Sort</option>
        <option value="mergeSort">Merge Sort</option>
        <option value="quickSort">Quick Sort</option>
      </select>

      <button id="btn-sort" class="ctrl-btn ctrl-btn--primary">
        ▶ Sort
      </button>

      <div class="ctrl-divider"></div>

      <button id="btn-new-array" class="ctrl-btn">
        🔀 New Array
      </button>

      <div class="ctrl-divider"></div>

      <div class="sort-input-group">
        <label for="array-size-input" class="sort-input-label">Array Size</label>
        <input type="number" id="array-size-input" class="sort-input"
               min="5" max="200" value="50" aria-label="Array Size" />
      </div>

      <div class="sort-input-group">
        <label class="sort-input-label">Custom Array</label>
        <input type="text" id="custom-array-input" class="sort-input sort-input--wide"
               placeholder="e.g. 38, 27, 43, 3, 9, 82" aria-label="Custom Array" />
        <button id="btn-use-custom" class="ctrl-btn ctrl-btn--small">Use</button>
      </div>

      <div class="ctrl-divider"></div>

      <div class="speed-group">
        <span class="speed-label">Speed</span>
        <input type="range" id="sort-speed-slider" class="speed-slider"
               min="1" max="100" value="50" aria-label="Sort Animation Speed" />
        <span id="sort-speed-value" class="speed-value">Med</span>
      </div>

      <div class="ctrl-divider"></div>

      <button id="btn-stop-sort" class="ctrl-btn ctrl-btn--danger" disabled>
        ⏹ Stop
      </button>
    </div>

    <div class="sorting-info-bar">
      <div class="sort-algo-info" id="sort-algo-info"></div>
      <div class="sort-stats" id="sort-stats">
        <div class="stat-item"><span>Comparisons:</span> <span class="stat-value" id="stat-comparisons">0</span></div>
        <div class="stat-item"><span>Swaps:</span> <span class="stat-value" id="stat-swaps">0</span></div>
        <div class="stat-item"><span>Time:</span> <span class="stat-value" id="stat-sort-time">0ms</span></div>
      </div>
      <div class="sort-legend">
        <div class="legend-item"><div class="legend-swatch" style="background: var(--grad-primary)"></div>Default</div>
        <div class="legend-item"><div class="legend-swatch" style="background: var(--cyan)"></div>Comparing</div>
        <div class="legend-item"><div class="legend-swatch" style="background: var(--red)"></div>Swapping</div>
        <div class="legend-item"><div class="legend-swatch" style="background: var(--purple)"></div>Pivot</div>
        <div class="legend-item"><div class="legend-swatch" style="background: var(--green)"></div>Sorted</div>
      </div>
    </div>

    <!-- Array Info Banner — shows array metadata & preview -->
    <div class="sorting-array-info" id="sorting-array-info"></div>

    <!-- Step Narration — live commentary during sort -->
    <div class="sorting-narration" id="sorting-narration">
      <span class="narration-icon">💡</span>
      <span class="narration-text">Press <strong>▶ Sort</strong> to begin visualization</span>
    </div>

    <div class="sorting-canvas-wrapper">
      <div id="sorting-bars" class="sorting-bars"></div>
      <div id="sorting-index-row" class="sorting-index-row"></div>
    </div>
  `;

  barsContainer = document.getElementById('sorting-bars');
  indexRow = document.getElementById('sorting-index-row');

  // Wire events
  document.getElementById('btn-sort').addEventListener('click', runSort);
  document.getElementById('btn-new-array').addEventListener('click', () => {
    if (isSorting) return;
    const size = Number(document.getElementById('array-size-input').value) || 50;
    generateArray(size);
  });
  document.getElementById('btn-stop-sort').addEventListener('click', stopSort);

  document.getElementById('btn-use-custom').addEventListener('click', () => {
    if (isSorting) return;
    const input = document.getElementById('custom-array-input').value.trim();
    if (!input) { showToast('Enter comma-separated numbers'); return; }
    const parsed = input.split(/[,\s]+/).map(Number).filter(n => !isNaN(n) && n > 0);
    if (parsed.length < 2) { showToast('Need at least 2 valid positive numbers'); return; }
    if (parsed.length > 200) { showToast('Max 200 elements allowed'); return; }
    array = parsed;
    arraySource = 'custom';
    renderBars();
    updateArrayInfo();
    resetStats();
    setNarration('info', `Custom array loaded — ${parsed.length} elements`);
    showToast(`Custom array loaded (${parsed.length} elements)`);
  });

  // Size input — live update
  document.getElementById('array-size-input').addEventListener('change', () => {
    if (isSorting) return;
    let size = Number(document.getElementById('array-size-input').value);
    size = Math.max(5, Math.min(200, size));
    document.getElementById('array-size-input').value = size;
    generateArray(size);
  });

  // Speed slider
  const speedSlider = document.getElementById('sort-speed-slider');
  const speedVal = document.getElementById('sort-speed-value');
  function updateSortSpeed() {
    const val = Number(speedSlider.value);
    if (val <= 25) speedVal.textContent = 'Slow';
    else if (val <= 70) speedVal.textContent = 'Med';
    else speedVal.textContent = 'Fast';
  }
  speedSlider.addEventListener('input', updateSortSpeed);
  updateSortSpeed();

  // Algo select — update info card
  const algoSelect = document.getElementById('sort-algo-select');
  algoSelect.addEventListener('change', updateAlgoInfo);
  updateAlgoInfo();

  // Generate initial array — defer to next frame so the section is visible and measurable
  requestAnimationFrame(() => {
    generateArray(50);
  });
}

/**
 * Generate a random array and render it.
 * @param {number} size
 */
function generateArray(size) {
  array = [];
  for (let i = 0; i < size; i++) {
    array.push(Math.floor(Math.random() * 400) + 10);
  }
  arraySource = 'random';
  renderBars();
  updateArrayInfo();
  resetStats();
  setNarration('info', `New random array generated — ${size} elements`);
}

/**
 * Render the bar chart from the current array.
 */
function renderBars() {
  barsContainer.innerHTML = '';
  if (indexRow) indexRow.innerHTML = '';
  if (array.length === 0) return;

  const maxVal = Math.max(...array);
  // Use container width if available, otherwise fallback to window width
  const containerWidth = barsContainer.clientWidth || (window.innerWidth - 40);
  // Calculate available height — use clientHeight or a sensible viewport-based fallback
  const containerHeight = barsContainer.clientHeight || Math.max(300, window.innerHeight - 340);
  const gap = 1; // matches CSS gap
  const totalGaps = (array.length - 1) * gap;
  const barWidth = Math.max(2, Math.floor((containerWidth - totalGaps) / array.length));

  // Determine whether to show value labels (only when bars are wide enough)
  const showLabel = barWidth >= 18;
  // Show index labels when bars are wide enough
  const showIndex = barWidth >= 14;

  array.forEach((val, i) => {
    const bar = document.createElement('div');
    bar.className = 'sort-bar';
    // Use pixel heights for reliable rendering
    const heightPx = Math.max(2, Math.floor((val / maxVal) * containerHeight));
    bar.style.height = `${heightPx}px`;
    bar.style.width = `${barWidth}px`;
    bar.dataset.index = i;
    bar.dataset.value = val;
    bar.dataset.showLabel = showLabel;
    bar.title = `Index: ${i}  |  Value: ${val}`;

    // Value label on top of bar
    const label = document.createElement('span');
    label.className = 'bar-value-label';
    label.textContent = val;
    bar.appendChild(label);

    barsContainer.appendChild(bar);
  });

  // Render index labels row below bars
  if (indexRow && showIndex) {
    array.forEach((_, i) => {
      const idxLabel = document.createElement('div');
      idxLabel.className = 'index-label';
      idxLabel.style.width = `${barWidth}px`;
      idxLabel.textContent = i;
      indexRow.appendChild(idxLabel);
    });
  }
}

/**
 * Update the array info banner.
 */
function updateArrayInfo() {
  const el = document.getElementById('sorting-array-info');
  if (!el || array.length === 0) return;

  const minVal = Math.min(...array);
  const maxVal = Math.max(...array);
  const sourceLabel = arraySource === 'custom' ? '📝 Custom' : '🎲 Random';
  const previewArr = array.length <= 20
    ? `[${array.join(', ')}]`
    : `[${array.slice(0, 12).join(', ')}, … , ${array.slice(-3).join(', ')}]`;

  el.innerHTML = `
    <div class="array-info-left">
      <span class="array-type-badge">${sourceLabel}</span>
      <span class="array-size-badge">${array.length} elements</span>
      <span class="array-range-badge">range: ${minVal} – ${maxVal}</span>
    </div>
    <span class="array-preview">${previewArr}</span>
  `;
}

/**
 * Set the narration banner text with an appropriate icon/style.
 * @param {'compare'|'swap'|'overwrite'|'pivot'|'sorted'|'done'|'info'} type
 * @param {string} text
 * @param {number} [stepNum] - current step number
 * @param {number} [totalSteps] - total steps
 */
function setNarration(type, text, stepNum, totalSteps) {
  const el = document.getElementById('sorting-narration');
  if (!el) return;

  const icons = {
    compare:   '🔍',
    swap:      '🔄',
    overwrite: '📝',
    pivot:     '📌',
    sorted:    '✅',
    done:      '🎉',
    info:      '💡',
  };

  const icon = icons[type] || '💡';
  const cssClass = `narration-text--${type}`;
  const counterHtml = (stepNum != null && totalSteps != null)
    ? `<span class="narration-step-counter">Step ${stepNum}/${totalSteps}</span>`
    : '';

  el.innerHTML = `
    <span class="narration-icon">${icon}</span>
    <span class="narration-text ${cssClass}">${text}</span>
    ${counterHtml}
  `;
}

/**
 * Update algorithm info card.
 */
function updateAlgoInfo() {
  const algo = document.getElementById('sort-algo-select').value;
  const info = algoInfo[algo];
  const el = document.getElementById('sort-algo-info');
  el.innerHTML = `
    <span class="algo-info-name">${info.name}</span>
    <span class="algo-info-badge">Time: ${info.time}</span>
    <span class="algo-info-badge">Space: ${info.space}</span>
    <span class="algo-info-badge">Stable: ${info.stable}</span>
  `;
}

/**
 * Reset sorting stats display.
 */
function resetStats() {
  document.getElementById('stat-comparisons').textContent = '0';
  document.getElementById('stat-swaps').textContent = '0';
  document.getElementById('stat-sort-time').textContent = '0ms';
}

/**
 * Get animation delay from the speed slider.
 * @returns {number} ms per step
 */
function getDelay() {
  const val = Number(document.getElementById('sort-speed-slider').value);
  // Exponential mapping: 1=slow(150ms), 50=med(10ms), 100=fast(1ms)
  return Math.max(1, Math.round(150 * Math.pow(0.95, val - 1)));
}

/**
 * Helper to get the display value of a bar by index.
 * @param {NodeList} bars
 * @param {number} idx
 * @returns {string}
 */
function barVal(bars, idx) {
  if (!bars[idx]) return '?';
  return bars[idx].dataset.value || '?';
}

/**
 * Run the selected sorting algorithm with animation.
 */
function runSort() {
  if (isSorting) return;

  // Clear any previous sorted states
  const bars = barsContainer.querySelectorAll('.sort-bar');
  bars.forEach(b => {
    b.classList.remove('bar-sorted', 'bar-comparing', 'bar-swapping', 'bar-pivot');
  });

  const algo = document.getElementById('sort-algo-select').value;
  const algoName = algoInfo[algo].name;
  const arrCopy = [...array];

  // Get steps
  let steps;
  const t0 = performance.now();
  switch (algo) {
    case 'bubbleSort':    steps = bubbleSort(arrCopy); break;
    case 'selectionSort': steps = selectionSort(arrCopy); break;
    case 'insertionSort': steps = insertionSort(arrCopy); break;
    case 'mergeSort':     steps = mergeSort(arrCopy); break;
    case 'quickSort':     steps = quickSort(arrCopy); break;
    default:              steps = bubbleSort(arrCopy);
  }
  const t1 = performance.now();

  document.getElementById('stat-sort-time').textContent = `${Math.round(t1 - t0)}ms`;

  setNarration('info', `Starting <strong>${algoName}</strong> — ${steps.length} steps to animate`, 0, steps.length);

  // Animate
  isSorting = true;
  setSortControlsEnabled(true);

  const delay = getDelay();
  let comparisons = 0;
  let swaps = 0;

  for (let i = 0; i < steps.length; i++) {
    const tid = setTimeout(() => {
      const step = steps[i];
      const allBars = barsContainer.querySelectorAll('.sort-bar');

      // Clear transient highlights
      allBars.forEach(b => b.classList.remove('bar-comparing', 'bar-swapping', 'bar-pivot'));

      switch (step.type) {
        case 'compare': {
          comparisons++;
          document.getElementById('stat-comparisons').textContent = comparisons;
          const [a, b] = step.indices;
          if (allBars[a]) allBars[a].classList.add('bar-comparing');
          if (allBars[b]) allBars[b].classList.add('bar-comparing');

          // Narration
          const valA = barVal(allBars, a);
          const valB = barVal(allBars, b);
          const cmpResult = Number(valA) > Number(valB) ? `${valA} > ${valB}` : `${valA} ≤ ${valB}`;
          setNarration('compare',
            `Comparing index [${a}]=${valA} with [${b}]=${valB}  →  ${cmpResult}`,
            i + 1, steps.length
          );
          break;
        }
        case 'swap': {
          swaps++;
          document.getElementById('stat-swaps').textContent = swaps;
          const [a, b] = step.indices;
          const valA = barVal(allBars, a);
          const valB = barVal(allBars, b);

          if (allBars[a]) allBars[a].classList.add('bar-swapping');
          if (allBars[b]) allBars[b].classList.add('bar-swapping');

          // Swap heights & labels
          const tmpH = allBars[a].style.height;
          const tmpT = allBars[a].title;
          allBars[a].style.height = allBars[b].style.height;
          allBars[a].title = allBars[b].title;
          allBars[b].style.height = tmpH;
          allBars[b].title = tmpT;

          // Swap value labels
          const lblA = allBars[a].querySelector('.bar-value-label');
          const lblB = allBars[b].querySelector('.bar-value-label');
          if (lblA && lblB) {
            const tmpLbl = lblA.textContent;
            lblA.textContent = lblB.textContent;
            lblB.textContent = tmpLbl;
          }

          // Swap dataset values
          const tmpDV = allBars[a].dataset.value;
          allBars[a].dataset.value = allBars[b].dataset.value;
          allBars[b].dataset.value = tmpDV;

          // Also swap in the internal array copy
          const tmpVal = array[a];
          array[a] = array[b];
          array[b] = tmpVal;

          // Narration
          setNarration('swap',
            `Swapping [${a}]=${valA} ↔ [${b}]=${valB}`,
            i + 1, steps.length
          );
          break;
        }
        case 'overwrite': {
          swaps++;
          document.getElementById('stat-swaps').textContent = swaps;
          const idx = step.index;
          const val = step.value;
          const oldVal = array[idx];
          array[idx] = val;
          const newMax = Math.max(...array);
          const cHeight = barsContainer.clientHeight || Math.max(300, window.innerHeight - 340);
          if (allBars[idx]) {
            const hPx = Math.max(2, Math.floor((val / (newMax || 1)) * cHeight));
            allBars[idx].style.height = `${hPx}px`;
            allBars[idx].title = `Index: ${idx}  |  Value: ${val}`;
            allBars[idx].dataset.value = val;
            allBars[idx].classList.add('bar-swapping');
            // Update value label
            const lbl = allBars[idx].querySelector('.bar-value-label');
            if (lbl) lbl.textContent = val;
          }

          // Narration
          setNarration('overwrite',
            `Writing value ${val} → index [${idx}] (was ${oldVal})`,
            i + 1, steps.length
          );
          break;
        }
        case 'pivot': {
          const idx = step.index;
          const pivotVal = barVal(allBars, idx);
          if (allBars[idx]) allBars[idx].classList.add('bar-pivot');
          setNarration('pivot',
            `Pivot selected → index [${idx}] = ${pivotVal}`,
            i + 1, steps.length
          );
          break;
        }
        case 'sorted': {
          const idx = step.index;
          if (allBars[idx]) {
            allBars[idx].classList.remove('bar-comparing', 'bar-swapping', 'bar-pivot');
            allBars[idx].classList.add('bar-sorted');
          }
          const sortedVal = barVal(allBars, idx);
          setNarration('sorted',
            `Element [${idx}]=${sortedVal} is now in its final position ✓`,
            i + 1, steps.length
          );
          break;
        }
      }

      // Last step
      if (i === steps.length - 1) {
        finishSort();
      }
    }, delay * i);
    appState.timeoutIds.push(tid);
  }

  if (steps.length === 0) {
    finishSort();
  }
}

/**
 * Stop the current sort animation.
 */
function stopSort() {
  clearTimeouts();
  isSorting = false;
  setSortControlsEnabled(false);

  // Clear all transient highlights
  const bars = barsContainer.querySelectorAll('.sort-bar');
  bars.forEach(b => b.classList.remove('bar-comparing', 'bar-swapping', 'bar-pivot'));

  setNarration('info', 'Sort stopped — array may be partially sorted');
  showToast('Sort stopped');
}

/**
 * Called when sorting animation completes.
 */
function finishSort() {
  isSorting = false;
  setSortControlsEnabled(false);

  // Mark all as sorted
  const bars = barsContainer.querySelectorAll('.sort-bar');
  bars.forEach(b => {
    b.classList.remove('bar-comparing', 'bar-swapping', 'bar-pivot');
    b.classList.add('bar-sorted');
  });

  setNarration('done', 'Sorting complete! All elements are in order 🎉');
  showToast('Sorting complete!');
}

/**
 * Enable/disable sorting controls.
 * @param {boolean} running
 */
function setSortControlsEnabled(running) {
  const disableIds = ['btn-sort', 'btn-new-array', 'sort-algo-select', 'array-size-input', 'btn-use-custom', 'custom-array-input'];
  for (const id of disableIds) {
    const el = document.getElementById(id);
    if (el) el.disabled = running;
  }
  const stopBtn = document.getElementById('btn-stop-sort');
  if (stopBtn) stopBtn.disabled = !running;

  const sortBtn = document.getElementById('btn-sort');
  if (sortBtn) sortBtn.textContent = running ? '⏳ Sorting...' : '▶ Sort';
}
