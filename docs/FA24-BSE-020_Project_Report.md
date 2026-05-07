# FA24-BSE-020 — Pathfinding Visualizer: Project Report

## 1. Project Overview

**Title:** Interactive Pathfinding Visualizer & Maze Generator  
**Author:** FA24-BSE-020  
**Technology:** Vanilla JavaScript (ES Modules), HTML5, CSS3  
**Deployment:** Static files — served via any HTTP server

This project is a browser-based educational tool that visually demonstrates how searching algorithms navigate a 2D grid to find the shortest path between two points. Users can draw walls as obstacles, generate mazes, and watch algorithms explore the grid in real-time with animated visual feedback.

---

## 2. Algorithms Implemented

### 2.1 Dijkstra's Algorithm

**Time Complexity:** O(V² ) where V = number of grid cells  
**Space Complexity:** O(V)

Dijkstra's algorithm is a **greedy, uninformed** search algorithm that explores nodes uniformly outward from the source. It guarantees the shortest path on graphs with non-negative edge weights.

**How it works in our grid:**
1. Initialize all nodes with `distance = Infinity`, start node with `distance = 0`
2. Maintain an unvisited set of all nodes
3. Pick the unvisited node with the smallest distance
4. Update all its unvisited neighbors: `newDist = current.distance + 1`
5. Repeat until the finish node is reached or all reachable nodes are visited

**Observation:** On an unweighted grid, Dijkstra's explores in a diamond-shaped wave pattern, expanding equally in all four directions.

### 2.2 A* Search Algorithm

**Time Complexity:** O(V log V) with a good heuristic  
**Space Complexity:** O(V)

A* is an **informed** search algorithm that uses a heuristic function to guide exploration toward the target. It combines Dijkstra's actual distance with an estimated distance to the goal.

**Key formula:** `f(n) = g(n) + h(n)`
- `g(n)`: actual cost from start to node n
- `h(n)`: estimated cost from node n to finish (Manhattan distance)
- `f(n)`: total estimated cost

**Heuristic — Manhattan Distance:**
```
h(node) = |node.row - finish.row| + |node.col - finish.col|
```

This heuristic is **admissible** (never overestimates) for a grid with uniform-cost movement in 4 directions, guaranteeing optimal paths.

**Observation:** A* explores significantly fewer nodes than Dijkstra by directing its search toward the finish node, resulting in a more focused, elongated exploration pattern.

### 2.3 Algorithm Comparison

| Property | Dijkstra | A* |
|----------|----------|-----|
| Type | Uninformed | Informed |
| Guarantee | Shortest path | Shortest path (with admissible heuristic) |
| Exploration | Uniform (diamond wave) | Directed (toward target) |
| Performance | Slower on large grids | Faster due to pruning |
| Use case | When no target info available | When target position is known |

---

## 3. Maze Generation

### 3.1 Recursive Division

A top-down approach that recursively divides the grid:
1. Start with a clear grid, add border walls
2. Choose an orientation (horizontal or vertical) based on the area's aspect ratio
3. Draw a wall across the full width/height, leaving one random gap (passage)
4. Recurse on both halves
5. Stop when the area is too small to divide

This produces mazes with long corridors and rooms, creating interesting pathfinding challenges.

### 3.2 Random Scatter

A simple approach that randomly marks ~30% of cells as walls. Produces open mazes with scattered obstacles, useful for quick testing.

---

## 4. Architecture

### 4.1 Separation of Concerns

The project follows strict separation between algorithms and UI:

- **`js/algorithms/`** — Pure functions that operate on data arrays only. Zero DOM access.
- **`js/components/`** — UI rendering and event handling. Consumes algorithm output.
- **`js/utils/`** — Shared helpers (grid operations, physics engine).
- **`js/state.js`** — Single source of truth for all application state.

### 4.2 Animation Strategy

Algorithms run synchronously and return arrays of visited nodes in order. Animation is achieved through `setTimeout` chains that progressively add CSS classes to grid cells, creating the wave-expansion effect. This approach:
- Keeps algorithm code simple and testable
- Provides smooth 60fps animation
- Allows cancellation via stored timeout IDs

---

## 5. Easter Egg — Antigravity

A hidden "Antigravity" button triggers a physics simulation:
1. Empty grid cells fade out
2. Colored nodes (walls, visited, path) detach from CSS Grid layout
3. Matter.js physics engine applies reversed gravity
4. Nodes float upward, bounce off browser edges
5. Toggle off restores the grid

This demonstrates integration of a physics library with DOM manipulation.

---

## 6. Technologies Used

| Technology | Purpose |
|------------|---------|
| HTML5 | Semantic page structure |
| CSS3 (Custom Properties, Grid, Keyframes) | Styling, layout, animations |
| Vanilla JavaScript (ES Modules) | Application logic |
| Matter.js (CDN) | Physics engine for easter egg |
| Google Fonts (Inter, JetBrains Mono) | Typography |

---

## 7. Conclusion

This project demonstrates that complex, interactive educational tools can be built with zero dependencies using modern browser APIs. The separation of algorithm logic from UI rendering makes the codebase maintainable and extensible — new algorithms can be added by simply implementing a function that returns visited nodes in order.
