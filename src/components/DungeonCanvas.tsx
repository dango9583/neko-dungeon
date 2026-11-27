import React, { useEffect, useRef } from 'react';
import { Grid, Player, Enemy, Item, Position, FloatingText, Trap, BossType } from '../types/game';
import { BOSS_SPRITES, ENEMY_SPRITES, GAME_SPRITES, ITEM_SPRITES, PlayerPose, SpriteRect, SpriteSheetKey, getPlayerSprite, loadSpriteAtlas } from '../data/spriteAtlas';

interface DungeonCanvasProps {
  grid: Grid;
  width: number;
  height: number;
  floor: number;
  exploredGrid: boolean[][];
  visibleGrid: boolean[][];
  player: Player;
  enemies: Enemy[];
  items: Item[];
  traps: Trap[];
  floatingTexts: FloatingText[];
  playerPose: PlayerPose;
  onTileClick?: (pos: Position) => void;
}

export const DungeonCanvas: React.FC<DungeonCanvasProps> = ({
  grid,
  width,
  height,
  floor,
  exploredGrid,
  visibleGrid,
  player,
  enemies,
  items,
  traps,
  floatingTexts,
  playerPose,
  onTileClick,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const mapViewRef = useRef({ columns: 0, rows: 0, x: 0, y: 0 });

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const container = canvas.parentElement;
    if (!container) return;

    const atlasLoadHandlers = new Map<SpriteSheetKey, () => void>();
    let drawFrame = () => {};
    const draw = () => {
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      const containerWidth = container.clientWidth || 360;
      const containerHeight = container.clientHeight || 360;
      const tileSize = Math.max(1, Math.floor(Math.min(
        48,
        containerWidth / Math.min(width, 9),
        containerHeight / Math.min(height, 9)
      )));
      const columns = Math.max(1, Math.min(width, Math.floor(containerWidth / tileSize)));
      const rows = Math.max(1, Math.min(height, Math.floor(containerHeight / tileSize)));
      const cameraX = Math.max(0, Math.min(width - columns, player.x - Math.floor(columns / 2)));
      const cameraY = Math.max(0, Math.min(height - rows, player.y - Math.floor(rows / 2)));
      mapViewRef.current = { columns, rows, x: cameraX, y: cameraY };

      canvas.width = columns * tileSize;
      canvas.height = rows * tileSize;
      ctx.imageSmoothingEnabled = false;
      ctx.fillStyle = '#090b10';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      const drawSprite = (sprite: SpriteRect, x: number, y: number, drawWidth: number, drawHeight: number, flipX = false) => {
        const sheet = sprite.sheet || 'legacy';
        const atlas = loadSpriteAtlas(sheet);
        if (!atlas.complete || atlas.naturalWidth === 0) {
          if (!atlasLoadHandlers.has(sheet)) {
            const onLoad = () => {
              atlasLoadHandlers.delete(sheet);
              drawFrame();
            };
            atlasLoadHandlers.set(sheet, onLoad);
            atlas.addEventListener('load', onLoad, { once: true });
          }
          return;
        }
        ctx.save();
        if (flipX) {
          ctx.translate(x + drawWidth, y);
          ctx.scale(-1, 1);
          ctx.drawImage(atlas, sprite.x, sprite.y, sprite.width, sprite.height, 0, 0, drawWidth, drawHeight);
        } else {
          ctx.drawImage(atlas, sprite.x, sprite.y, sprite.width, sprite.height, x, y, drawWidth, drawHeight);
        }
        ctx.restore();
      };

      const tilePosition = (worldX: number, worldY: number) => ({
        x: (worldX - cameraX) * tileSize,
        y: (worldY - cameraY) * tileSize,
      });

      for (let screenY = 0; screenY < rows; screenY++) {
        for (let screenX = 0; screenX < columns; screenX++) {
          const worldX = cameraX + screenX;
          const worldY = cameraY + screenY;
          const isExplored = exploredGrid[worldY]?.[worldX];
          const isVisible = visibleGrid[worldY]?.[worldX];
          const px = screenX * tileSize;
          const py = screenY * tileSize;

          if (!isExplored) {
            ctx.fillStyle = '#090b10';
            ctx.fillRect(px, py, tileSize, tileSize);
            continue;
          }

          const tile = grid[worldY]?.[worldX];
          if (tile === 'WALL') {
            ctx.fillStyle = '#26272a';
            ctx.fillRect(px, py, tileSize, tileSize);
            drawSprite(GAME_SPRITES.tiles.stoneWall, px, py, tileSize, tileSize);
          } else {
            const tileVariation = (worldX * 17 + worldY * 31 + floor * 13) % 17;
            const variation = floor >= 10 && tileVariation === 0
              ? (floor % 2 === 0 ? GAME_SPRITES.tiles.earthFloor : GAME_SPRITES.tiles.sandFloor)
              : tileVariation < 3
                ? GAME_SPRITES.tiles.mossFloor
                : tileVariation === 3
                  ? GAME_SPRITES.tiles.crackedFloor
                  : GAME_SPRITES.tiles.stoneFloor;
            ctx.fillStyle = '#3b3b38';
            ctx.fillRect(px, py, tileSize, tileSize);
            drawSprite(variation, px, py, tileSize, tileSize);
            const themeTint = floor === 30 ? 'rgba(150, 35, 15, 0.38)' : floor < 10 ? 'rgba(55, 75, 45, 0.12)' : floor < 20 ? 'rgba(45, 145, 210, 0.30)' : floor < 30 ? 'rgba(225, 65, 20, 0.30)' : floor < 40 ? 'rgba(100, 55, 165, 0.30)' : `hsla(${(Math.floor((floor - 1) / 10) * 37) % 360}, 48%, 48%, 0.27)`;
            ctx.fillStyle = themeTint;
            ctx.fillRect(px, py, tileSize, tileSize);

            if (tile === 'STAIRS') {
              drawSprite(GAME_SPRITES.tiles.stairs, px + tileSize * 0.04, py + tileSize * 0.04, tileSize * 0.92, tileSize * 0.92);
            }
          }

          if (!isVisible) {
            ctx.fillStyle = 'rgba(5, 8, 13, 0.62)';
            ctx.fillRect(px, py, tileSize, tileSize);
          }
          ctx.strokeStyle = isVisible ? 'rgba(10, 12, 14, 0.24)' : 'rgba(4, 6, 10, 0.45)';
          ctx.lineWidth = 1;
          ctx.strokeRect(px + 0.5, py + 0.5, tileSize - 1, tileSize - 1);
        }
      }

      items.forEach((item) => {
        if (!visibleGrid[item.y]?.[item.x]) return;
        const { x, y } = tilePosition(item.x, item.y);
        const sprite = GAME_SPRITES.items[item.spriteKey as keyof typeof GAME_SPRITES.items] ||
          GAME_SPRITES.items[ITEM_SPRITES[item.category]];
        const itemHeight = tileSize * 0.68;
        const itemWidth = Math.min(tileSize * 0.72, itemHeight * (sprite.width / sprite.height));
        drawSprite(sprite, x + (tileSize - itemWidth) / 2, y + tileSize * 0.25, itemWidth, itemHeight);
      });

      traps.forEach((trap) => {
        if (!trap.revealed || !visibleGrid[trap.y]?.[trap.x]) return;
        const { x, y } = tilePosition(trap.x, trap.y);
        drawSprite(GAME_SPRITES.tiles.trap, x + tileSize * 0.1, y + tileSize * 0.1, tileSize * 0.8, tileSize * 0.8);
      });

      enemies.forEach((enemy) => {
        if (!visibleGrid[enemy.y]?.[enemy.x]) return;
        const { x, y } = tilePosition(enemy.x, enemy.y);
        const hitEffect = floatingTexts.find((text) => text.effectSprite === 'hit' && text.x === enemy.x && text.y === enemy.y);
        const shake = hitEffect ? Math.sin((Date.now() - hitEffect.createdAt) * 0.09) * tileSize * 0.08 : 0;
        const sprite = enemy.isBoss
          ? BOSS_SPRITES[enemy.type as BossType]
          : GAME_SPRITES.enemies[ENEMY_SPRITES[enemy.type]];
        if (enemy.isBoss) {
          const scale = Math.min(tileSize * 2.15 / sprite.width, tileSize * 1.55 / sprite.height);
          const spriteWidth = sprite.width * scale;
          const spriteHeight = sprite.height * scale;
          drawSprite(sprite, x + tileSize / 2 - spriteWidth / 2 + shake, y + tileSize / 2 - spriteHeight * 0.62, spriteWidth, spriteHeight);
        } else {
          const spriteHeight = tileSize * 0.92;
          const spriteWidth = Math.min(tileSize * 0.96, spriteHeight * (sprite.width / sprite.height));
          drawSprite(sprite, x + (tileSize - spriteWidth) / 2 + shake, y + tileSize * 0.06, spriteWidth, spriteHeight);
        }

        if (enemy.isAsleep || enemy.isConfused) {
          const statusSize = tileSize * 0.32;
          drawSprite(GAME_SPRITES.effects.status, x + tileSize - statusSize, y, statusSize, statusSize);
        }

        if (enemy.isBoss) {
          ctx.strokeStyle = 'rgba(245, 184, 67, 0.8)';
          ctx.lineWidth = 2;
          ctx.strokeRect(x + 2, y + 2, tileSize - 4, tileSize - 4);
        }
      });

      const playerScreen = tilePosition(player.x, player.y);
      const playerSprite = getPlayerSprite(player.facing, playerPose);
      const playerHeight = tileSize * 0.96;
      const playerWidth = Math.min(tileSize * 0.96, playerHeight * (playerSprite.width / playerSprite.height));
      const lunge = playerPose === 'attack' ? tileSize * 0.1 : 0;
      const lungeX = player.facing === 'left' ? -lunge : player.facing === 'right' ? lunge : 0;
      const lungeY = player.facing === 'up' ? -lunge : player.facing === 'down' ? lunge : 0;
      drawSprite(
        playerSprite,
        playerScreen.x + (tileSize - playerWidth) / 2 + lungeX,
        playerScreen.y + tileSize * 0.02 + lungeY,
        playerWidth,
        playerHeight,
        playerPose === 'attack' && player.facing === 'left'
      );
      if (player.status?.length) {
        const statusSize = tileSize * 0.32;
        drawSprite(GAME_SPRITES.effects.status, playerScreen.x + tileSize - statusSize, playerScreen.y, statusSize, statusSize);
      }

      const now = Date.now();
      floatingTexts.forEach((floatingText) => {
        if (!visibleGrid[floatingText.y]?.[floatingText.x]) return;
        const elapsed = now - floatingText.createdAt;
        const duration = floatingText.duration || 1200;
        if (elapsed > duration) return;

        const progress = elapsed / duration;
        const { x, y } = tilePosition(floatingText.x, floatingText.y);
        const textX = x + tileSize / 2;
        const textY = y + tileSize / 2 - progress * 20;
        ctx.save();
        ctx.globalAlpha = floatingText.effectSprite ? Math.sin(progress * Math.PI) : 1 - progress;
        if (floatingText.effectSprite) {
          const sprite = GAME_SPRITES.effects[floatingText.effectSprite as keyof typeof GAME_SPRITES.effects];
          if (sprite) {
            const size = tileSize * (floatingText.effectSprite === 'explosion' ? 1.6 : 1.2);
            drawSprite(sprite, textX - size / 2, textY - size / 2, size, size);
          }
        }
        if (!floatingText.text) {
          ctx.restore();
          return;
        }
        ctx.font = `bold ${Math.floor(tileSize * 0.42)}px sans-serif`;
        ctx.textAlign = 'center';
        ctx.fillStyle = floatingText.color;
        ctx.strokeStyle = '#08090b';
        ctx.lineWidth = 3;
        ctx.strokeText(floatingText.text, textX, textY);
        ctx.fillText(floatingText.text, textX, textY);
        ctx.restore();
      });
    };

    let animationFrame: number | null = null;
    drawFrame = () => {
      draw();
      const hasActiveEffects = floatingTexts.some((text) => Date.now() - text.createdAt < (text.duration || 1200));
      if (hasActiveEffects) animationFrame = requestAnimationFrame(drawFrame);
      else animationFrame = null;
    };

    const resizeObserver = new ResizeObserver(draw);
    resizeObserver.observe(container);
    drawFrame();

    return () => {
      resizeObserver.disconnect();
      for (const [sheet, handler] of atlasLoadHandlers) {
        loadSpriteAtlas(sheet).removeEventListener('load', handler);
      }
      if (animationFrame !== null) cancelAnimationFrame(animationFrame);
    };
  }, [grid, width, height, floor, exploredGrid, visibleGrid, player, playerPose, enemies, items, traps, floatingTexts]);

  const handleCanvasClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!onTileClick || !canvasRef.current) return;
    const rect = canvasRef.current.getBoundingClientRect();
    const clickX = e.clientX - rect.left;
    const clickY = e.clientY - rect.top;

    const mapView = mapViewRef.current;
    const tileSize = canvasRef.current.width / mapView.columns;
    const gridX = mapView.x + Math.floor(clickX / tileSize);
    const gridY = mapView.y + Math.floor(clickY / tileSize);

    if (gridX >= 0 && gridX < width && gridY >= 0 && gridY < height) {
      onTileClick({ x: gridX, y: gridY });
    }
  };

  return (
    <div className="flex justify-center items-center w-full h-full overflow-hidden">
      <canvas
        ref={canvasRef}
        onClick={handleCanvasClick}
        className="block touch-none max-w-full max-h-full"
      />
    </div>
  );
};
