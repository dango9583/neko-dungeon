import React, { useEffect, useRef } from 'react';
import { Enemy, Grid, Item, Position, Trap } from '../types/game';
import { GAME_SPRITES, loadSpriteAtlas, SpriteRect } from '../data/spriteAtlas';

interface MiniMapProps {
  grid: Grid;
  width: number;
  height: number;
  exploredGrid: boolean[][];
  playerPos: Position;
  stairsPos: Position;
  visibleGrid: boolean[][];
  enemies: Enemy[];
  items: Item[];
  traps: Trap[];
}

export const MiniMap: React.FC<MiniMapProps> = ({
  grid,
  width,
  height,
  exploredGrid,
  playerPos,
  stairsPos,
  visibleGrid,
  enemies,
  items,
  traps,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const scale = 3;
    canvas.width = width * scale;
    canvas.height = height * scale;
    ctx.imageSmoothingEnabled = false;

    ctx.fillStyle = '#090d16';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    const atlas = loadSpriteAtlas();
    const drawIcon = (sprite: SpriteRect, x: number, y: number) => {
      if (atlas.complete && atlas.naturalWidth > 0) {
        ctx.drawImage(atlas, sprite.x, sprite.y, sprite.width, sprite.height, x * scale, y * scale, scale, scale);
      }
    };

    const drawMap = () => {
      ctx.fillStyle = '#090d16';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      for (let y = 0; y < height; y++) {
        for (let x = 0; x < width; x++) {
        const isExplored = exploredGrid[y]?.[x];
        if (!isExplored) continue;

        const tile = grid[y]?.[x];
        if (tile === 'WALL') {
          ctx.fillStyle = '#746d64';
        } else if (tile === 'FLOOR' || tile === 'STAIRS') {
          ctx.fillStyle = '#b1a38b';
        }

        ctx.fillRect(x * scale, y * scale, scale, scale);

        if (x === stairsPos.x && y === stairsPos.y && isExplored) {
          drawIcon(GAME_SPRITES.ui.minimapStairs, x, y);
        }
        if (visibleGrid[y]?.[x]) {
          if (traps.some((trap) => trap.x === x && trap.y === y && trap.revealed)) drawIcon(GAME_SPRITES.ui.minimapTrap, x, y);
          if (items.some((item) => item.x === x && item.y === y)) drawIcon(GAME_SPRITES.ui.minimapItem, x, y);
          const enemy = enemies.find((entry) => entry.x === x && entry.y === y);
          if (enemy) drawIcon(enemy.isBoss ? GAME_SPRITES.ui.minimapBoss : GAME_SPRITES.ui.minimapEnemy, x, y);
        }
        }
      }

      drawIcon(GAME_SPRITES.ui.minimapPlayer, playerPos.x, playerPos.y);
    };

    atlas.addEventListener('load', drawMap);
    drawMap();
    return () => atlas.removeEventListener('load', drawMap);
  }, [grid, width, height, exploredGrid, visibleGrid, playerPos, stairsPos, enemies, items, traps]);

  return (
    <div className="shrink-0 border border-[#746047] bg-[#16181b] p-1 pointer-events-none" aria-label="ミニマップ">
      <canvas ref={canvasRef} className="block" />
    </div>
  );
};
