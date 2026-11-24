import { Grid, Position } from '../types/game';
import { Room } from './dungeonGenerator';

export function computeVisibility(
  grid: Grid,
  width: number,
  height: number,
  playerPos: Position,
  rooms: Room[],
  visionRadius: number = 5,
  isFullyIlluminated: boolean = false
): { visibleGrid: boolean[][]; exploredGrid: boolean[][] } {
  const visibleGrid: boolean[][] = Array.from({ length: height }, () =>
    Array.from({ length: width }, () => false)
  );

  if (isFullyIlluminated) {
    // Scroll of Light illuminates entire floor!
    for (let y = 0; y < height; y++) {
      for (let x = 0; x < width; x++) {
        visibleGrid[y][x] = true;
      }
    }
    return { visibleGrid, exploredGrid: visibleGrid };
  }

  // Always reveal player position
  visibleGrid[playerPos.y][playerPos.x] = true;

  // Check if player is inside any carved room
  const currentRoom = rooms.find(
    (r) =>
      playerPos.x >= r.x &&
      playerPos.x < r.x + r.width &&
      playerPos.y >= r.y &&
      playerPos.y < r.y + r.height
  );

  if (currentRoom) {
    // Inside room: Entire room + 1-tile wall perimeter is visible
    const minX = Math.max(0, currentRoom.x - 1);
    const maxX = Math.min(width - 1, currentRoom.x + currentRoom.width);
    const minY = Math.max(0, currentRoom.y - 1);
    const maxY = Math.min(height - 1, currentRoom.y + currentRoom.height);

    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        visibleGrid[y][x] = true;
      }
    }
  }

  // Raycasting for vision radius in corridors or around corners
  const minX = Math.max(0, playerPos.x - visionRadius);
  const maxX = Math.min(width - 1, playerPos.x + visionRadius);
  const minY = Math.max(0, playerPos.y - visionRadius);
  const maxY = Math.min(height - 1, playerPos.y + visionRadius);

  for (let ty = minY; ty <= maxY; ty++) {
    for (let tx = minX; tx <= maxX; tx++) {
      const dist = Math.hypot(tx - playerPos.x, ty - playerPos.y);
      if (dist <= visionRadius) {
        if (hasLineOfSight(grid, playerPos.x, playerPos.y, tx, ty)) {
          visibleGrid[ty][tx] = true;
        }
      }
    }
  }

  return { visibleGrid, exploredGrid: visibleGrid };
}

// Bresenham's line algorithm to check obstruction between (x0,y0) and (x1,y1)
export function hasLineOfSight(
  grid: Grid,
  x0: number,
  y0: number,
  x1: number,
  y1: number
): boolean {
  let dx = Math.abs(x1 - x0);
  let dy = Math.abs(y1 - y0);
  let sx = x0 < x1 ? 1 : -1;
  let sy = y0 < y1 ? 1 : -1;
  let err = dx - dy;

  let cx = x0;
  let cy = y0;

  while (true) {
    if (cx === x1 && cy === y1) return true;

    // Check if intermediate tile is a wall (blocks sight beyond it)
    if (grid[cy]?.[cx] === 'WALL' && !(cx === x0 && cy === y0)) {
      // Wall itself is visible, but line stops
      return cx === x1 && cy === y1;
    }

    let e2 = 2 * err;
    if (e2 > -dy) {
      err -= dy;
      cx += sx;
    }
    if (e2 < dx) {
      err += dx;
      cy += sy;
    }
  }
}
