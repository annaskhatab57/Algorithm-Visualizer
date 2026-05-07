/**
 * Maze generation algorithms.
 * Returns arrays of wall-nodes in order for animated placement.
 */

/**
 * Recursive Division maze generator.
 * Creates a maze by recursively dividing the grid with walls that have single passages.
 * @param {Object[][]} grid
 * @param {{row:number,col:number}} startPos
 * @param {{row:number,col:number}} finishPos
 * @returns {Object[]} wallsInOrder
 */
export function recursiveDivisionMaze(grid, startPos, finishPos) {
  const walls = [];
  const rows = grid.length;
  const cols = grid[0].length;

  // Add border walls
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      if (r === 0 || r === rows - 1 || c === 0 || c === cols - 1) {
        if (!isSpecial(r, c, startPos, finishPos)) {
          walls.push(grid[r][c]);
        }
      }
    }
  }

  // Recursively divide inner area
  divide(grid, 1, rows - 2, 1, cols - 2, chooseOrientation(cols - 2, rows - 2), walls, startPos, finishPos);

  return walls;
}

/**
 * @param {Object[][]} grid
 * @param {number} rStart
 * @param {number} rEnd
 * @param {number} cStart
 * @param {number} cEnd
 * @param {'horizontal'|'vertical'} orientation
 * @param {Object[]} walls
 * @param {Object} startPos
 * @param {Object} finishPos
 */
function divide(grid, rStart, rEnd, cStart, cEnd, orientation, walls, startPos, finishPos) {
  if (rEnd - rStart < 1 || cEnd - cStart < 1) return;

  const horizontal = orientation === 'horizontal';

  if (horizontal) {
    // Choose a random row to put a wall on
    const possibleRows = [];
    for (let r = rStart; r <= rEnd; r++) possibleRows.push(r);
    if (possibleRows.length < 2) return;
    const wallRow = possibleRows[Math.floor(Math.random() * possibleRows.length)];

    // Choose a random passage
    const passageCol = cStart + Math.floor(Math.random() * (cEnd - cStart + 1));

    // Draw horizontal wall with one gap
    for (let c = cStart; c <= cEnd; c++) {
      if (c === passageCol) continue;
      if (isSpecial(wallRow, c, startPos, finishPos)) continue;
      walls.push(grid[wallRow][c]);
    }

    // Recurse on top and bottom halves
    const topHeight = wallRow - rStart;
    const bottomHeight = rEnd - wallRow;
    const width = cEnd - cStart + 1;
    divide(grid, rStart, wallRow - 1, cStart, cEnd, chooseOrientation(width, topHeight), walls, startPos, finishPos);
    divide(grid, wallRow + 1, rEnd, cStart, cEnd, chooseOrientation(width, bottomHeight), walls, startPos, finishPos);
  } else {
    // Choose a random column to put a wall on
    const possibleCols = [];
    for (let c = cStart; c <= cEnd; c++) possibleCols.push(c);
    if (possibleCols.length < 2) return;
    const wallCol = possibleCols[Math.floor(Math.random() * possibleCols.length)];

    // Choose a random passage
    const passageRow = rStart + Math.floor(Math.random() * (rEnd - rStart + 1));

    // Draw vertical wall with one gap
    for (let r = rStart; r <= rEnd; r++) {
      if (r === passageRow) continue;
      if (isSpecial(r, wallCol, startPos, finishPos)) continue;
      walls.push(grid[r][wallCol]);
    }

    // Recurse on left and right halves
    const height = rEnd - rStart + 1;
    const leftWidth = wallCol - cStart;
    const rightWidth = cEnd - wallCol;
    divide(grid, rStart, rEnd, cStart, wallCol - 1, chooseOrientation(leftWidth, height), walls, startPos, finishPos);
    divide(grid, rStart, rEnd, wallCol + 1, cEnd, chooseOrientation(rightWidth, height), walls, startPos, finishPos);
  }
}

/**
 * Random maze — scatter walls at a given density.
 * @param {Object[][]} grid
 * @param {{row:number,col:number}} startPos
 * @param {{row:number,col:number}} finishPos
 * @param {number} density 0-1
 * @returns {Object[]} wallsInOrder
 */
export function randomMaze(grid, startPos, finishPos, density = 0.3) {
  const walls = [];
  for (const row of grid) {
    for (const node of row) {
      if (isSpecial(node.row, node.col, startPos, finishPos)) continue;
      if (Math.random() < density) {
        walls.push(node);
      }
    }
  }
  // Shuffle for random animation order
  for (let i = walls.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [walls[i], walls[j]] = [walls[j], walls[i]];
  }
  return walls;
}

/** Check if a cell is start or finish. */
function isSpecial(r, c, startPos, finishPos) {
  return (r === startPos.row && c === startPos.col) ||
         (r === finishPos.row && c === finishPos.col);
}

/** Choose wall orientation based on area shape. */
function chooseOrientation(width, height) {
  if (width < height) return 'horizontal';
  if (height < width) return 'vertical';
  return Math.random() > 0.5 ? 'horizontal' : 'vertical';
}
