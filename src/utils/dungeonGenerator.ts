import { Grid, Position, Enemy, Item, TileType, EnemyType, Trap } from '../types/game';
import { ENEMY_TEMPLATES, getFloorConfig, ITEM_TEMPLATES } from '../data/gameData';

export interface Room {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface DungeonData {
  grid: Grid;
  width: number;
  height: number;
  playerStart: Position;
  stairsPos: Position;
  enemies: Enemy[];
  items: Item[];
  rooms: Room[];
  traps: Trap[];
}

export function generateDungeon(floorNumber: number): DungeonData {
  const config = getFloorConfig(floorNumber);
  const width = config.width;
  const height = config.height;

  // Initialize grid with WALLs
  const grid: Grid = Array.from({ length: height }, () =>
    Array.from({ length: width }, () => 'WALL' as TileType)
  );

  const rooms: Room[] = [];
  const numRoomsToAttempt = Math.floor(Math.random() * (config.maxRooms - config.minRooms + 1)) + config.minRooms;

  for (let i = 0; i < numRoomsToAttempt * 32 && rooms.length < numRoomsToAttempt; i++) {
    const rWidth = Math.floor(Math.random() * 3) + 3; // 3 to 5
    const rHeight = Math.floor(Math.random() * 3) + 3; // 3 to 5
    const rx = Math.floor(Math.random() * (width - rWidth - 2)) + 1;
    const ry = Math.floor(Math.random() * (height - rHeight - 2)) + 1;

    const newRoom: Room = { x: rx, y: ry, width: rWidth, height: rHeight };

    // Check overlap with existing rooms (including 1-tile border)
    let overlaps = false;
    for (const r of rooms) {
      if (
        newRoom.x <= r.x + r.width &&
        newRoom.x + newRoom.width >= r.x &&
        newRoom.y <= r.y + r.height &&
        newRoom.y + newRoom.height >= r.y
      ) {
        overlaps = true;
        break;
      }
    }

    if (!overlaps) {
      rooms.push(newRoom);
      // Carve room
      for (let y = ry; y < ry + rHeight; y++) {
        for (let x = rx; x < rx + rWidth; x++) {
          grid[y][x] = 'FLOOR';
        }
      }
    }
  }

  // Fallback: If room carving created 0 rooms, carve central room
  if (rooms.length === 0) {
    const fallbackRoom: Room = { x: 2, y: 2, width: width - 4, height: height - 4 };
    rooms.push(fallbackRoom);
    for (let y = fallbackRoom.y; y < fallbackRoom.y + fallbackRoom.height; y++) {
      for (let x = fallbackRoom.x; x < fallbackRoom.x + fallbackRoom.width; x++) {
        grid[y][x] = 'FLOOR';
      }
    }
  }

  // Connect rooms with corridors
  for (let i = 0; i < rooms.length - 1; i++) {
    const roomA = rooms[i];
    const roomB = rooms[i + 1];

    const startX = Math.floor(roomA.x + roomA.width / 2);
    const startY = Math.floor(roomA.y + roomA.height / 2);
    const endX = Math.floor(roomB.x + roomB.width / 2);
    const endY = Math.floor(roomB.y + roomB.height / 2);

    let cx = startX;
    let cy = startY;

    while (cx !== endX) {
      if (cx >= 1 && cx < width - 1 && cy >= 1 && cy < height - 1) {
        grid[cy][cx] = 'FLOOR';
      }
      cx += endX > cx ? 1 : -1;
    }
    while (cy !== endY) {
      if (cx >= 1 && cx < width - 1 && cy >= 1 && cy < height - 1) {
        grid[cy][cx] = 'FLOOR';
      }
      cy += endY > cy ? 1 : -1;
    }
    grid[endY][endX] = 'FLOOR';
  }

  // Collect all walkable FLOOR positions
  const floorPositions: Position[] = [];
  for (let y = 1; y < height - 1; y++) {
    for (let x = 1; x < width - 1; x++) {
      if (grid[y][x] === 'FLOOR') {
        floorPositions.push({ x, y });
      }
    }
  }

  // Shuffle positions
  const availablePos = [...floorPositions].sort(() => Math.random() - 0.5);

  // Pick player start
  const playerStart = availablePos.pop() || { x: 1, y: 1 };

  // Find furthest reachable tile from playerStart for stairs
  let stairsPos = availablePos.pop() || { x: width - 2, y: height - 2 };
  let bossPos: Position | null = null;
  let maxDist = -1;
  const distances = getDistancesFrom(grid, width, height, playerStart);

  for (const pos of floorPositions) {
    const d = distances[`${pos.x},${pos.y}`];
    if (d !== undefined && d > maxDist) {
      maxDist = d;
      stairsPos = pos;
    }
  }

  if (config.isBossFloor) {
    const bossRoom = [...rooms].sort((a, b) => {
      const centerA = { x: a.x + Math.floor(a.width / 2), y: a.y + Math.floor(a.height / 2) };
      const centerB = { x: b.x + Math.floor(b.width / 2), y: b.y + Math.floor(b.height / 2) };
      return (distances[`${centerB.x},${centerB.y}`] || 0) - (distances[`${centerA.x},${centerA.y}`] || 0);
    })[0];
    const bossRoomTiles: Position[] = [];
    for (let y = bossRoom.y; y < bossRoom.y + bossRoom.height; y++) {
      for (let x = bossRoom.x; x < bossRoom.x + bossRoom.width; x++) {
        if (!(x === playerStart.x && y === playerStart.y)) bossRoomTiles.push({ x, y });
      }
    }
    bossPos = bossRoomTiles.sort((a, b) =>
      (distances[`${b.x},${b.y}`] || 0) - (distances[`${a.x},${a.y}`] || 0)
    )[Math.floor(bossRoomTiles.length / 2)] || { x: bossRoom.x + 1, y: bossRoom.y + 1 };
    stairsPos = { x: -1, y: -1 };
  } else {
    grid[stairsPos.y][stairsPos.x] = 'STAIRS';
  }

  // Filter available positions excluding playerStart & stairsPos
  const spawnPositions = floorPositions.filter(
    (p) => !(p.x === playerStart.x && p.y === playerStart.y) && !(p.x === stairsPos.x && p.y === stairsPos.y) &&
      !(bossPos && p.x === bossPos.x && p.y === bossPos.y)
  ).sort(() => Math.random() - 0.5);

  // Spawn Enemies
  const enemies: Enemy[] = [];

  if (config.isBossFloor) {
    const bossTemplate = ENEMY_TEMPLATES[config.bossType || 'king_neko'];
    const bossCycle = Math.floor((Math.floor(floorNumber / 5) - 1) / 6);
    const bossHp = Math.floor(bossTemplate.maxHp * (1 + bossCycle * 0.25));
    enemies.push({
      id: `boss_${Date.now()}`,
      type: bossTemplate.type,
      name: bossTemplate.name,
      x: bossPos!.x,
      y: bossPos!.y,
      hp: bossHp,
      maxHp: bossHp,
      atk: bossTemplate.atk + bossCycle * 2,
      def: bossTemplate.def + bossCycle,
      goldReward: Math.floor(Math.random() * (bossTemplate.goldMax - bossTemplate.goldMin + 1)) + bossTemplate.goldMin,
      expReward: bossTemplate.expReward,
      facing: 'down',
      color: bossTemplate.color,
      avatarIcon: bossTemplate.avatarIcon,
      behavior: bossTemplate.behavior,
      isBoss: true,
    });
  }

  for (let i = 0; i < config.enemyCount && spawnPositions.length > 0; i++) {
    const pos = spawnPositions.pop()!;
    const randomType: EnemyType = config.enemyTypes[Math.floor(Math.random() * config.enemyTypes.length)];
    const template = ENEMY_TEMPLATES[randomType];

    enemies.push({
      id: `enemy_${i}_${Date.now()}`,
      type: randomType,
      name: template.name,
      x: pos.x,
      y: pos.y,
      hp: template.maxHp,
      maxHp: template.maxHp,
      atk: template.atk,
      def: template.def,
      goldReward: Math.floor(Math.random() * (template.goldMax - template.goldMin + 1)) + template.goldMin,
      expReward: template.expReward,
      facing: 'down',
      color: template.color,
      avatarIcon: template.avatarIcon,
      behavior: template.behavior,
      isBoss: template.isBoss,
    });
  }

  // Spawn Items (Variety of Food, Herbs, Wands, Scrolls, Pots)
  const items: Item[] = [];
  const potionKeys = ['potion_small', 'potion_medium', 'potion_large'];
  const itemKeys = Object.keys(ITEM_TEMPLATES).filter((key) => !potionKeys.includes(key));

  for (let i = 0; i < config.itemCount && spawnPositions.length > 0; i++) {
    const pos = spawnPositions.pop()!;
    const potionRoll = Math.random();
    const randomKey = potionRoll < 0.12
      ? (Math.random() < 0.55 ? 'potion_small' : Math.random() < 0.67 ? 'potion_medium' : 'potion_large')
      : itemKeys[Math.floor(Math.random() * itemKeys.length)];
    const template = ITEM_TEMPLATES[randomKey];

    items.push({
      id: `item_${i}_${Date.now()}`,
      name: template.name,
      category: template.category,
      description: template.description,
      x: pos.x,
      y: pos.y,
      icon: template.icon,
      spriteKey: template.spriteKey,
      charges: template.charges,
      healAmount: template.healAmount,
      fullnessAmount: template.fullnessAmount,
      effectType: template.effectType,
      containedItems: template.category === 'pot' ? [] : undefined,
      potCapacity: template.potCapacity,
    });
  }

  const traps: Trap[] = [];
  const trapCount = floorNumber >= 3 ? Math.min(4, 1 + Math.floor(floorNumber / 5)) : 0;
  for (let i = 0; i < trapCount && spawnPositions.length > 0; i++) {
    const pos = spawnPositions.pop()!;
    traps.push({
      id: `trap_${floorNumber}_${i}_${Date.now()}`,
      ...pos,
      kind: Math.random() > 0.5 ? 'spikes' : 'pit',
      revealed: false,
      triggered: false,
    });
  }

  return {
    grid,
    width,
    height,
    playerStart,
    stairsPos,
    enemies,
    items,
    rooms,
    traps,
  };
}

export function getDistancesFrom(grid: Grid, width: number, height: number, start: Position): Record<string, number> {
  const distances: Record<string, number> = {};
  const queue: { pos: Position; dist: number }[] = [{ pos: start, dist: 0 }];
  distances[`${start.x},${start.y}`] = 0;

  const dirs = [
    { x: 0, y: -1 },
    { x: 0, y: 1 },
    { x: -1, y: 0 },
    { x: 1, y: 0 },
  ];

  while (queue.length > 0) {
    const { pos, dist } = queue.shift()!;

    for (const d of dirs) {
      const nx = pos.x + d.x;
      const ny = pos.y + d.y;

      if (nx >= 0 && nx < width && ny >= 0 && ny < height && grid[ny][nx] !== 'WALL') {
        const key = `${nx},${ny}`;
        if (distances[key] === undefined) {
          distances[key] = dist + 1;
          queue.push({ pos: { x: nx, y: ny }, dist: dist + 1 });
        }
      }
    }
  }

  return distances;
}

export function getNextStepTowards(
  grid: Grid,
  width: number,
  height: number,
  from: Position,
  to: Position,
  occupiedPositions: Set<string>,
  canPassWalls: boolean = false
): Position | null {
  if (Math.abs(from.x - to.x) + Math.abs(from.y - to.y) <= 1) {
    return null;
  }

  const directions = [
    { x: 0, y: -1 },
    { x: 0, y: 1 },
    { x: -1, y: 0 },
    { x: 1, y: 0 },
  ];

  const queue: { position: Position; firstStep: Position | null }[] = [
    { position: from, firstStep: null },
  ];
  const visited = new Set([`${from.x},${from.y}`]);

  for (let head = 0; head < queue.length; head++) {
    const current = queue[head];

    for (const direction of directions) {
      const x = current.position.x + direction.x;
      const y = current.position.y + direction.y;
      if (x <= 0 || x >= width - 1 || y <= 0 || y >= height - 1) continue;
      if (!canPassWalls && grid[y]?.[x] === 'WALL') continue;

      const key = `${x},${y}`;
      if (visited.has(key) || occupiedPositions.has(key)) continue;
      visited.add(key);

      const nextPosition = { x, y };
      const firstStep = current.firstStep || nextPosition;
      if (Math.abs(x - to.x) + Math.abs(y - to.y) === 1) {
        return firstStep;
      }

      queue.push({ position: nextPosition, firstStep });
    }
  }

  return null;
}
