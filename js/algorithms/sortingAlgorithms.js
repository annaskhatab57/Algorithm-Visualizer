/**
 * Sorting Algorithms — each returns an array of animation steps.
 *
 * Step types:
 *  - { type: 'compare', indices: [i, j] }        — highlight two bars being compared
 *  - { type: 'swap', indices: [i, j] }            — swap two bars
 *  - { type: 'overwrite', index: i, value: v }    — set arr[i] = v (for merge sort)
 *  - { type: 'sorted', index: i }                 — mark bar as in final position
 *  - { type: 'pivot', index: i }                  — mark bar as pivot
 */

/**
 * Bubble Sort — O(n²)
 * @param {number[]} arr - copy of the array
 * @returns {Object[]} steps
 */
export function bubbleSort(arr) {
  const steps = [];
  const a = [...arr];
  const n = a.length;

  for (let i = 0; i < n - 1; i++) {
    for (let j = 0; j < n - i - 1; j++) {
      steps.push({ type: 'compare', indices: [j, j + 1] });
      if (a[j] > a[j + 1]) {
        steps.push({ type: 'swap', indices: [j, j + 1] });
        [a[j], a[j + 1]] = [a[j + 1], a[j]];
      }
    }
    steps.push({ type: 'sorted', index: n - i - 1 });
  }
  steps.push({ type: 'sorted', index: 0 });

  return steps;
}

/**
 * Selection Sort — O(n²)
 * @param {number[]} arr - copy of the array
 * @returns {Object[]} steps
 */
export function selectionSort(arr) {
  const steps = [];
  const a = [...arr];
  const n = a.length;

  for (let i = 0; i < n - 1; i++) {
    let minIdx = i;
    for (let j = i + 1; j < n; j++) {
      steps.push({ type: 'compare', indices: [minIdx, j] });
      if (a[j] < a[minIdx]) {
        minIdx = j;
      }
    }
    if (minIdx !== i) {
      steps.push({ type: 'swap', indices: [i, minIdx] });
      [a[i], a[minIdx]] = [a[minIdx], a[i]];
    }
    steps.push({ type: 'sorted', index: i });
  }
  steps.push({ type: 'sorted', index: n - 1 });

  return steps;
}

/**
 * Insertion Sort — O(n²)
 * @param {number[]} arr - copy of the array
 * @returns {Object[]} steps
 */
export function insertionSort(arr) {
  const steps = [];
  const a = [...arr];
  const n = a.length;

  steps.push({ type: 'sorted', index: 0 });

  for (let i = 1; i < n; i++) {
    const key = a[i];
    let j = i - 1;

    steps.push({ type: 'compare', indices: [i, j] });

    while (j >= 0 && a[j] > key) {
      steps.push({ type: 'compare', indices: [j, j + 1] });
      steps.push({ type: 'overwrite', index: j + 1, value: a[j] });
      a[j + 1] = a[j];
      j--;
    }
    steps.push({ type: 'overwrite', index: j + 1, value: key });
    a[j + 1] = key;
    steps.push({ type: 'sorted', index: i });
  }

  return steps;
}

/**
 * Merge Sort — O(n log n)
 * @param {number[]} arr - copy of the array
 * @returns {Object[]} steps
 */
export function mergeSort(arr) {
  const steps = [];
  const a = [...arr];
  mergeSortHelper(a, 0, a.length - 1, steps);

  // Mark all as sorted at the end
  for (let i = 0; i < a.length; i++) {
    steps.push({ type: 'sorted', index: i });
  }

  return steps;
}

function mergeSortHelper(a, left, right, steps) {
  if (left >= right) return;

  const mid = Math.floor((left + right) / 2);
  mergeSortHelper(a, left, mid, steps);
  mergeSortHelper(a, mid + 1, right, steps);
  merge(a, left, mid, right, steps);
}

function merge(a, left, mid, right, steps) {
  const leftArr = a.slice(left, mid + 1);
  const rightArr = a.slice(mid + 1, right + 1);

  let i = 0, j = 0, k = left;

  while (i < leftArr.length && j < rightArr.length) {
    steps.push({ type: 'compare', indices: [left + i, mid + 1 + j] });
    if (leftArr[i] <= rightArr[j]) {
      steps.push({ type: 'overwrite', index: k, value: leftArr[i] });
      a[k] = leftArr[i];
      i++;
    } else {
      steps.push({ type: 'overwrite', index: k, value: rightArr[j] });
      a[k] = rightArr[j];
      j++;
    }
    k++;
  }

  while (i < leftArr.length) {
    steps.push({ type: 'overwrite', index: k, value: leftArr[i] });
    a[k] = leftArr[i];
    i++;
    k++;
  }

  while (j < rightArr.length) {
    steps.push({ type: 'overwrite', index: k, value: rightArr[j] });
    a[k] = rightArr[j];
    j++;
    k++;
  }
}

/**
 * Quick Sort — O(n log n) average
 * @param {number[]} arr - copy of the array
 * @returns {Object[]} steps
 */
export function quickSort(arr) {
  const steps = [];
  const a = [...arr];
  quickSortHelper(a, 0, a.length - 1, steps);

  // Mark all as sorted at the end
  for (let i = 0; i < a.length; i++) {
    steps.push({ type: 'sorted', index: i });
  }

  return steps;
}

function quickSortHelper(a, low, high, steps) {
  if (low >= high) {
    if (low === high) {
      steps.push({ type: 'sorted', index: low });
    }
    return;
  }

  const pivotIdx = partition(a, low, high, steps);
  steps.push({ type: 'sorted', index: pivotIdx });
  quickSortHelper(a, low, pivotIdx - 1, steps);
  quickSortHelper(a, pivotIdx + 1, high, steps);
}

function partition(a, low, high, steps) {
  const pivot = a[high];
  steps.push({ type: 'pivot', index: high });

  let i = low - 1;

  for (let j = low; j < high; j++) {
    steps.push({ type: 'compare', indices: [j, high] });
    if (a[j] < pivot) {
      i++;
      if (i !== j) {
        steps.push({ type: 'swap', indices: [i, j] });
        [a[i], a[j]] = [a[j], a[i]];
      }
    }
  }

  if (i + 1 !== high) {
    steps.push({ type: 'swap', indices: [i + 1, high] });
    [a[i + 1], a[high]] = [a[high], a[i + 1]];
  }

  return i + 1;
}
