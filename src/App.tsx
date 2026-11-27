import React, { useState, useEffect, useCallback, useRef } from 'react';
import {
  GameState,
  Player,
  Enemy,
  Item,
  Grid,
  Position,
  Direction,
  LogMessage,
  FloatingText,
  Trap,
} from './types/game';
import { ENEMY_TEMPLATES, INITIAL_PLAYER, ITEM_TEMPLATES } from './data/gameData';
import { generateDungeon, getNextStepTowards, Room } from './utils/dungeonGenerator';
import { computeVisibility, hasLineOfSight } from './utils/visibility';
import { soundManager } from './utils/sound';
import { PlayerPose } from './data/spriteAtlas';

import { HUD } from './components/HUD';
import { DungeonCanvas } from './components/DungeonCanvas';
import { ControlPad } from './components/ControlPad';
import { MiniMap } from './components/MiniMap';
import { TitleScreen } from './components/TitleScreen';
import { InventoryModal } from './components/InventoryModal';
import { MessageLogModal } from './components/MessageLogModal';
import { StairModal } from './components/StairModal';
import { GameOverModal } from './components/GameOverModal';
import { GameClearModal } from './components/GameClearModal';

export default function App() {
  const [bestFloor, setBestFloor] = useState(() => Number(localStorage.getItem('neko-dungeon-best-floor') || 1));
  const [cleared30, setCleared30] = useState(() => localStorage.getItem('neko-dungeon-cleared-30') === 'true');
  const [gameState, setGameState] = useState<GameState>('TITLE');
  const [floor, setFloor] = useState<number>(1);

  const [grid, setGrid] = useState<Grid>([]);
  const [gridWidth, setGridWidth] = useState<number>(12);
  const [gridHeight, setGridHeight] = useState<number>(12);
  const [stairsPos, setStairsPos] = useState<Position>({ x: -1, y: -1 });
  const [rooms, setRooms] = useState<Room[]>([]);

  // Fog of war grids
  const [exploredGrid, setExploredGrid] = useState<boolean[][]>([]);
  const [visibleGrid, setVisibleGrid] = useState<boolean[][]>([]);
  const [isFullyIlluminated, setIsFullyIlluminated] = useState<boolean>(false);

  const [player, setPlayer] = useState<Player>({ ...INITIAL_PLAYER, x: 1, y: 1 });
  const [enemies, setEnemies] = useState<Enemy[]>([]);
  const [items, setItems] = useState<Item[]>([]);
  const [traps, setTraps] = useState<Trap[]>([]);
  const [inventory, setInventory] = useState<Item[]>([]);
  const [pendingThrowIndex, setPendingThrowIndex] = useState<number | null>(null);
  const [playerPose, setPlayerPose] = useState<PlayerPose>('idle');
  const [toastMessage, setToastMessage] = useState('');
  const poseTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const [turnCount, setTurnCount] = useState<number>(0);
  const [logs, setLogs] = useState<LogMessage[]>([]);
  const [floatingTexts, setFloatingTexts] = useState<FloatingText[]>([]);
  const [isMuted, setIsMuted] = useState<boolean>(false);
  const [showLogModal, setShowLogModal] = useState<boolean>(false);

  // Helper: Log message creator
  const addLog = useCallback((text: string, type: LogMessage['type'] = 'info') => {
    setLogs((prev) => [
      {
        id: `log_${Date.now()}_${Math.random()}`,
        text,
        type,
        timestamp: Date.now(),
      },
      ...prev.slice(0, 40),
    ]);
  }, []);

  // Helper: Floating damage text creator
  const addFloatingText = useCallback((x: number, y: number, text: string, color: string, effectSprite?: string) => {
    setFloatingTexts((prev) => [
      ...prev,
      {
        id: `ft_${Date.now()}_${Math.random()}`,
        x,
        y,
        text,
        color,
        createdAt: Date.now(),
        effectSprite,
        duration: effectSprite ? 520 : 1200,
      },
    ]);
  }, []);

  const animatePlayer = useCallback((pose: PlayerPose) => {
    if (poseTimer.current) clearTimeout(poseTimer.current);
    setPlayerPose(pose);
    poseTimer.current = setTimeout(() => setPlayerPose('idle'), 180);
  }, []);

  const finishFinalBoss = useCallback((boss: Enemy, winner: Player) => {
    if (floor !== 30 || !boss.isBoss || boss.type !== 'dark_neko') return false;
    setPlayer(winner);
    setCleared30(true);
    try {
      localStorage.setItem('neko-dungeon-cleared-30', 'true');
      localStorage.setItem('neko-dungeon-clear-date', new Date().toISOString());
    } catch {
      // The in-memory clear state still works when browser storage is unavailable.
    }
    setGameState('GAME_CLEAR');
    soundManager.playVictory();
    addLog('最終ボスを撃破した！ DUNGEON CLEAR!', 'boss');
    return true;
  }, [floor, addLog]);

  const showToast = useCallback((message: string) => {
    setToastMessage(message);
    window.setTimeout(() => setToastMessage((current) => current === message ? '' : current), 1900);
  }, []);

  // Update Fog of War / Visibility
  const updateVisibilityState = useCallback(
    (currentGrid: Grid, w: number, h: number, pPos: Position, currentRooms: Room[], illuminated: boolean) => {
      const { visibleGrid: nextVisible } = computeVisibility(
        currentGrid,
        w,
        h,
        pPos,
        currentRooms,
        5,
        illuminated
      );

      setVisibleGrid(nextVisible);

      // Merge into persistent exploredGrid
      setExploredGrid((prev) => {
        const nextExplored = prev.length === h ? prev.map((row) => [...row]) : Array.from({ length: h }, () => Array.from({ length: w }, () => false));
        for (let y = 0; y < h; y++) {
          for (let x = 0; x < w; x++) {
            if (nextVisible[y]?.[x]) {
              nextExplored[y][x] = true;
            }
          }
        }
        return nextExplored;
      });
    },
    []
  );

  // Initialize a floor
  const setupFloor = useCallback(
    (targetFloor: number, keepPlayerStats?: Player) => {
      const dungeon = generateDungeon(targetFloor);
      setGrid(dungeon.grid);
      setGridWidth(dungeon.width);
      setGridHeight(dungeon.height);
      setStairsPos(dungeon.stairsPos);
      setEnemies(dungeon.enemies);
      setItems(dungeon.items);
      setTraps(dungeon.traps);
      setRooms(dungeon.rooms);
      setIsFullyIlluminated(false);

      // Initialize fog of war grids
      const emptyExplored = Array.from({ length: dungeon.height }, () =>
        Array.from({ length: dungeon.width }, () => false)
      );
      setExploredGrid(emptyExplored);

      const initialP = keepPlayerStats || { ...INITIAL_PLAYER, x: dungeon.playerStart.x, y: dungeon.playerStart.y };
      const newP = {
        ...initialP,
        x: dungeon.playerStart.x,
        y: dungeon.playerStart.y,
      };
      setPlayer(newP);

      updateVisibilityState(dungeon.grid, dungeon.width, dungeon.height, { x: newP.x, y: newP.y }, dungeon.rooms, false);

      setFloor(targetFloor);
      setBestFloor((best) => {
        const next = Math.max(best, targetFloor);
        localStorage.setItem('neko-dungeon-best-floor', String(next));
        return next;
      });
      soundManager.playStairs();
      addLog(`【${targetFloor}階】へ進んだ！`, 'stairs');
      showToast(`【${targetFloor}階】へ進んだ！`);

      if (targetFloor % 5 === 0) {
        const bossName = ENEMY_TEMPLATES[dungeon.enemies.find((enemy) => enemy.isBoss)?.type || 'king_neko'].name;
        addLog(`${bossName}の気配がする…`, 'boss');
        showToast(`${bossName}が待ち受ける階`);
      }
    },
    [addLog, showToast, updateVisibilityState, cleared30]
  );

  const revealBossStairs = useCallback((boss: Enemy, currentGrid: Grid) => {
    const stairGrid = currentGrid.map((row) => [...row]);
    stairGrid[boss.y][boss.x] = 'STAIRS';
    setGrid(stairGrid);
    setStairsPos({ x: boss.x, y: boss.y });
    addLog(`${boss.name}を倒した！階段が現れた！`, 'boss');
    showToast(`${boss.name}を倒した！階段が現れた！`);
    addFloatingText(boss.x, boss.y, '', '#ffffff', 'explosion');
    return stairGrid;
  }, [addFloatingText, addLog, showToast]);

  // Start fresh game
  const handleStartGame = useCallback(() => {
    setInventory([]);
    setLogs([]);
    setFloatingTexts([]);
    setToastMessage('');
    setTurnCount(0);
    setGameState('PLAYING');
    soundManager.startBgm();
    soundManager.playMeow();
    setupFloor(1, { ...INITIAL_PLAYER, x: 1, y: 1 });
  }, [setupFloor]);

  const handleResumeGame = () => {
    try {
      const raw = localStorage.getItem('neko-dungeon-save');
      if (!raw) return;
      const save = JSON.parse(raw);
      if (save.version !== 1 || !Array.isArray(save.grid) || !save.player) throw new Error('invalid save');
      const keepCurrentItems = (items: unknown) => Array.isArray(items) ? items.filter((item: Item) => Object.values(ITEM_TEMPLATES).some((template) => template.name === item?.name)) : [];
      setFloor(save.floor); setPlayer(save.player); setInventory(keepCurrentItems(save.inventory)); setEnemies(Array.isArray(save.enemies) ? save.enemies : []);
      setItems(keepCurrentItems(save.items));
      setTraps(save.traps || []); setGrid(save.grid); setGridWidth(save.gridWidth); setGridHeight(save.gridHeight);
      setStairsPos(save.stairsPos); setRooms(save.rooms || []); setExploredGrid(save.exploredGrid || []);
      setTurnCount(save.turnCount || 0);
      setCleared30(Boolean(save.cleared30) || localStorage.getItem('neko-dungeon-cleared-30') === 'true');
      setBestFloor(Math.max(bestFloor, save.bestFloor || 1));
      setGameState('PLAYING'); updateVisibilityState(save.grid, save.gridWidth, save.gridHeight, save.player, save.rooms || [], false);
    } catch {
      showToast('保存データを読み込めませんでした');
    }
  };

  const handleToggleMute = () => {
    const muted = soundManager.toggleMute();
    setIsMuted(muted);
  };

  useEffect(() => {
    if (gameState === 'TITLE' || gameState === 'GAME_OVER' || gameState === 'GAME_CLEAR') {
      soundManager.stopBgm();
    }
  }, [gameState]);

  // Turn Resolution: Process Enemy AI & Hunger Depletion
  const processTurnEnd = useCallback(
    (updatedPlayer: Player, currentEnemies: Enemy[], currentGrid: Grid, w: number, h: number, currentRooms: Room[], illuminated: boolean) => {
      let newPlayerHp = updatedPlayer.hp;
      let newFullness = updatedPlayer.fullness;
      const nextTurn = turnCount + 1;
      setTurnCount(nextTurn);

      // 1. Hunger Depletion
      if (nextTurn % 5 === 0) {
        newFullness = Math.max(0, newFullness - 1);
      }

      if (newFullness === 20 || newFullness === 10) {
        addLog('満腹度が少なくなってきた。', 'warning');
        showToast('満腹度に注意');
      }

      // Starving damage if Fullness === 0
      if (newFullness === 0) {
        newPlayerHp -= 1;
        addLog(`腹ペコでHPが減っている！`, 'warning');
        addFloatingText(updatedPlayer.x, updatedPlayer.y, `-1`, '#f59e0b');
      }

      if (updatedPlayer.status?.includes('poison')) {
        newPlayerHp -= 1;
        addLog('毒でHPが減っている！', 'warning');
        addFloatingText(updatedPlayer.x, updatedPlayer.y, '-1', '#8bd66f', 'status');
      }

      // 2. Enemy AI Actions
      const nextEnemies: Enemy[] = [];
      const occupied = new Set(
        currentEnemies
          .filter((enemy) => enemy.hp > 0)
          .map((enemy) => `${enemy.x},${enemy.y}`)
      );
      occupied.add(`${updatedPlayer.x},${updatedPlayer.y}`);
      const canMoveEnemyTo = (x: number, y: number, canPassWalls: boolean) =>
        x > 0 &&
        x < w - 1 &&
        y > 0 &&
        y < h - 1 &&
        (canPassWalls || currentGrid[y]?.[x] !== 'WALL') &&
        !occupied.has(`${x},${y}`);
      const advanceConfusion = (enemy: Enemy): Enemy => {
        if (!enemy.isConfused) return enemy;
        const confuseTurns = Math.max(0, (enemy.confuseTurns ?? 3) - 1);
        return {
          ...enemy,
          isConfused: confuseTurns > 0,
          confuseTurns: confuseTurns > 0 ? confuseTurns : undefined,
        };
      };

      // Compute current visibility for enemy AI target detection
      const { visibleGrid: curVis } = computeVisibility(currentGrid, w, h, { x: updatedPlayer.x, y: updatedPlayer.y }, currentRooms, 5, illuminated);

      for (const enemy of currentEnemies) {
        if (enemy.hp <= 0) continue;
        occupied.delete(`${enemy.x},${enemy.y}`);

        // Skip sleeping enemies
        if (enemy.isAsleep) {
          const sleepTurns = Math.max(0, (enemy.sleepTurns ?? 2) - 1);
          nextEnemies.push({
            ...advanceConfusion(enemy),
            isAsleep: sleepTurns > 0,
            sleepTurns: sleepTurns > 0 ? sleepTurns : undefined,
          });
          occupied.add(`${enemy.x},${enemy.y}`);
          continue;
        }

        const isVisibleToPlayer = curVis[enemy.y]?.[enemy.x];
        const isAdjacent = Math.abs(enemy.x - updatedPlayer.x) + Math.abs(enemy.y - updatedPlayer.y) === 1;

        const distance = Math.abs(enemy.x - updatedPlayer.x) + Math.abs(enemy.y - updatedPlayer.y);
        const sameRow = enemy.y === updatedPlayer.y;
        const sameColumn = enemy.x === updatedPlayer.x;
        const rangedDistance = Math.abs(enemy.x - updatedPlayer.x) + Math.abs(enemy.y - updatedPlayer.y);
        const canFireRanged = enemy.behavior === 'ranged' && isVisibleToPlayer && (sameRow || sameColumn) && rangedDistance <= 2 &&
          hasLineOfSight(currentGrid, enemy.x, enemy.y, updatedPlayer.x, updatedPlayer.y);

        if ((isAdjacent || canFireRanged) && !enemy.isConfused) {
          // Attack Player
          const damage = Math.max(1, enemy.atk - updatedPlayer.def);
          newPlayerHp -= damage;

          addLog(`${enemy.name}の攻撃！ 猫は ${damage} のダメージを受けた！`, 'combat');
          addFloatingText(updatedPlayer.x, updatedPlayer.y, `-${damage}`, '#ef4444');
          soundManager.playHit();

          nextEnemies.push(enemy);
          occupied.add(`${enemy.x},${enemy.y}`);
        } else {
          // Movement AI based on behavior
          let nextPos: Position | null = null;
          const canPassWalls = enemy.behavior === 'ghost_pass';

          if (enemy.isConfused) {
            // Confused: move random direction
            const randDirs = [
              { x: 0, y: -1 },
              { x: 0, y: 1 },
              { x: -1, y: 0 },
              { x: 1, y: 0 },
            ];
            const d = randDirs[Math.floor(Math.random() * randDirs.length)];
            const rx = enemy.x + d.x;
            const ry = enemy.y + d.y;
            if (canMoveEnemyTo(rx, ry, canPassWalls)) {
              nextPos = { x: rx, y: ry };
            }
          } else if (enemy.behavior === 'charger' && (enemy.x === updatedPlayer.x || enemy.y === updatedPlayer.y) && isVisibleToPlayer) {
            // Wild Boar Charger: Charge 2 steps towards player in straight line
            const dx = Math.sign(updatedPlayer.x - enemy.x);
            const dy = Math.sign(updatedPlayer.y - enemy.y);
            const cx = enemy.x + dx;
            const cy = enemy.y + dy;
            if (canMoveEnemyTo(cx, cy, false)) {
              nextPos = { x: cx, y: cy };
            }
          } else if (isVisibleToPlayer || enemy.behavior === 'ghost_pass') {
            // Pathfind towards player
            nextPos = getNextStepTowards(currentGrid, w, h, { x: enemy.x, y: enemy.y }, { x: updatedPlayer.x, y: updatedPlayer.y }, occupied, canPassWalls);
          } else {
            // Wanderer / Unseen enemy: Random step
            if (Math.random() < 0.5) {
              const randDirs = [
                { x: 0, y: -1 },
                { x: 0, y: 1 },
                { x: -1, y: 0 },
                { x: 1, y: 0 },
              ];
              const d = randDirs[Math.floor(Math.random() * randDirs.length)];
              const rx = enemy.x + d.x;
              const ry = enemy.y + d.y;
              if (canMoveEnemyTo(rx, ry, false)) {
                nextPos = { x: rx, y: ry };
              }
            }
          }

          if (nextPos) {
            let facing: Direction = enemy.facing;
            if (nextPos.x > enemy.x) facing = 'right';
            else if (nextPos.x < enemy.x) facing = 'left';
            else if (nextPos.y > enemy.y) facing = 'down';
            else if (nextPos.y < enemy.y) facing = 'up';

            nextEnemies.push({
              ...advanceConfusion(enemy),
              x: nextPos.x,
              y: nextPos.y,
              facing,
            });
            occupied.add(`${nextPos.x},${nextPos.y}`);
          } else {
            nextEnemies.push(advanceConfusion(enemy));
            occupied.add(`${enemy.x},${enemy.y}`);
          }
        }
      }

      setEnemies(nextEnemies);

      // Update Player State
      const finalPlayer = { ...updatedPlayer, hp: Math.max(0, newPlayerHp), fullness: newFullness };
      setPlayer(finalPlayer);

      // Recompute Fog of War
      updateVisibilityState(currentGrid, w, h, { x: finalPlayer.x, y: finalPlayer.y }, currentRooms, illuminated);

      // Check Game Over
      if (newPlayerHp <= 0) {
        setGameState('GAME_OVER');
        soundManager.playGameOver();
        addLog(`猫は力尽きて倒れてしまった… GAME OVER`, 'combat');
      }
    },
    [turnCount, addLog, addFloatingText, showToast, updateVisibilityState]
  );

  // Handle Movement & Bump-to-Attack
  const handleMove = useCallback(
    (dir: Direction) => {
      if (gameState !== 'PLAYING') return;

      let dx = 0;
      let dy = 0;
      if (dir === 'up') dy = -1;
      if (dir === 'down') dy = 1;
      if (dir === 'left') dx = -1;
      if (dir === 'right') dx = 1;

      const nx = player.x + dx;
      const ny = player.y + dy;

      // Check Wall Collision
      if (nx < 0 || nx >= gridWidth || ny < 0 || ny >= gridHeight || grid[ny]?.[nx] === 'WALL') {
        setPlayer((prev) => ({ ...prev, facing: dir }));
        return;
      }

      // Check Enemy on Target Tile (Bump to Attack!)
      const targetEnemyIndex = enemies.findIndex((e) => e.x === nx && e.y === ny && e.hp > 0);

      if (targetEnemyIndex !== -1) {
        animatePlayer('attack');
        const targetEnemy = enemies[targetEnemyIndex];
        const damage = Math.max(1, player.atk - targetEnemy.def);
        const remainingHp = targetEnemy.hp - damage;

        soundManager.playHit();
        addLog(`猫の攻撃！ ${targetEnemy.name}に ${damage} のダメージ！`, 'combat');
        addFloatingText(nx, ny, `-${damage}`, '#fbbf24', 'hit');
        addFloatingText(nx, ny, '', '#ffffff', 'slash');

        let updatedEnemies = [...enemies];
        let updatedPlayer = { ...player, facing: dir };

        if (remainingHp <= 0) {
          // Defeat Enemy!
          addLog(`${targetEnemy.name}を倒した！ (${targetEnemy.expReward} EXP, ${targetEnemy.goldReward} G)`, 'combat');
          soundManager.playItemPickup();
          addFloatingText(nx, ny, '', '#ffffff', 'explosion');

          updatedEnemies = updatedEnemies.filter((_, idx) => idx !== targetEnemyIndex);

          let newGold = updatedPlayer.gold + targetEnemy.goldReward;
          let newExp = updatedPlayer.exp + targetEnemy.expReward;
          let newLevel = updatedPlayer.level;
          let newExpToNext = updatedPlayer.expToNext;
          let newMaxHp = updatedPlayer.maxHp;
          let newAtk = updatedPlayer.atk;
          let newHp = updatedPlayer.hp;

          while (newExp >= newExpToNext) {
            newLevel += 1;
            newExp -= newExpToNext;
            newExpToNext = Math.floor(newExpToNext * 1.5);
            newMaxHp += 20;
            newAtk += 3;
            newHp = newMaxHp;
            soundManager.playLevelUp();
            addLog(`✨ レベルアップ！ Lv.${newLevel} になった！（最大HP+20, 攻撃力+3）`, 'level');
            addFloatingText(player.x, player.y, `LV UP!`, '#38bdf8');
          }

          updatedPlayer = {
            ...updatedPlayer,
            gold: newGold,
            exp: newExp,
            level: newLevel,
            expToNext: newExpToNext,
            maxHp: newMaxHp,
            atk: newAtk,
            hp: newHp,
          };

          if (targetEnemy.isBoss && finishFinalBoss(targetEnemy, updatedPlayer)) {
            setPlayer(updatedPlayer);
            setEnemies(updatedEnemies);
            return;
          }

          if (targetEnemy.isBoss) {
            const stairGrid = revealBossStairs(targetEnemy, grid);
            setPlayer(updatedPlayer);
            setEnemies(updatedEnemies);
            soundManager.playVictory();
            processTurnEnd(updatedPlayer, updatedEnemies, stairGrid, gridWidth, gridHeight, rooms, isFullyIlluminated);
            return;
          }
        } else {
          // Update enemy (Wake up if asleep)
          updatedEnemies[targetEnemyIndex] = {
            ...targetEnemy,
            hp: remainingHp,
            isAsleep: false,
            sleepTurns: undefined,
          };
        }

        setEnemies(updatedEnemies);
        processTurnEnd(updatedPlayer, updatedEnemies, grid, gridWidth, gridHeight, rooms, isFullyIlluminated);
        return;
      }

      // Move Player to new tile
      animatePlayer('move');
      soundManager.playStep();
      let updatedPlayer: Player = {
        ...player,
        x: nx,
        y: ny,
        facing: dir,
      };

      // Auto Pick Item if space available
      const itemOnTileIndex = items.findIndex((i) => i.x === nx && i.y === ny);
      if (itemOnTileIndex !== -1) {
        const itemToPick = items[itemOnTileIndex];
        if (inventory.length < 8) {
          setInventory((prev) => [...prev, itemToPick]);
          setItems((prev) => prev.filter((_, idx) => idx !== itemOnTileIndex));
          soundManager.playItemPickup();
          addLog(`${itemToPick.icon} ${itemToPick.name} を拾った！`, 'item');
          addFloatingText(nx, ny, '+1', '#38bdf8', 'critical');
          showToast(`${itemToPick.name}を拾った！`);
        } else {
          addLog(`持ち物がいっぱいで ${itemToPick.name} を拾えなかった！`, 'warning');
        }
      }

      const trapIndex = traps.findIndex((trap) => trap.x === nx && trap.y === ny && !trap.triggered);
      if (trapIndex !== -1) {
        const trap = traps[trapIndex];
        const nextTraps = [...traps];
        nextTraps[trapIndex] = { ...trap, revealed: true, triggered: true };
        setTraps(nextTraps);
        const damage = trap.kind === 'pit' ? 12 : 8;
        updatedPlayer = { ...updatedPlayer, hp: updatedPlayer.hp - damage };
        addLog(`${trap.kind === 'pit' ? '落とし穴' : 'トゲの罠'}にかかった！ HP-${damage}`, 'warning');
        addFloatingText(nx, ny, `-${damage}`, '#ef4444', 'hit');
        showToast('罠にかかった！');
      }

      // Check Stairs
      if (nx === stairsPos.x && ny === stairsPos.y) {
        setPlayer(updatedPlayer);
        setGameState('STAIR_PROMPT');
        return;
      }

      processTurnEnd(updatedPlayer, enemies, grid, gridWidth, gridHeight, rooms, isFullyIlluminated);
    },
    [gameState, floor, player, enemies, items, traps, inventory, grid, gridWidth, gridHeight, stairsPos, rooms, isFullyIlluminated, addLog, addFloatingText, animatePlayer, revealBossStairs, showToast, processTurnEnd, finishFinalBoss]
  );

  // Wait / Pass Turn
  const handleWaitTurn = () => {
    if (gameState !== 'PLAYING') return;

    let newHp = player.hp;
    if (newHp < player.maxHp && player.fullness > 0) {
      newHp = Math.min(player.maxHp, newHp + 1);
    }

    addLog(`猫はその場で様子をうかがった。`, 'info');
    soundManager.playStep();
    processTurnEnd({ ...player, hp: newHp }, enemies, grid, gridWidth, gridHeight, rooms, isFullyIlluminated);
  };

  // Use Item
  const handleUseItem = (itemIndex: number) => {
    if (itemIndex < 0 || itemIndex >= inventory.length) return;

    const item = inventory[itemIndex];
    let updatedPlayer = { ...player };
    let updatedEnemies = [...enemies];
    let updatedGrid = grid;
    let updatedInventory = inventory.filter((_, idx) => idx !== itemIndex);

    soundManager.playMeow();

    // Food Consumption
    if (item.category === 'food') {
      const amount = item.fullnessAmount || 50;
      updatedPlayer.fullness = Math.min(updatedPlayer.maxFullness, updatedPlayer.fullness + amount);
      if (item.healAmount) updatedPlayer.hp = Math.min(updatedPlayer.maxHp, updatedPlayer.hp + item.healAmount);
      addLog(`${item.icon} ${item.name} を食べた！ 満腹度が ${amount} 回復した！`, 'item');
      showToast(`${item.name}を食べた！`);
      addFloatingText(player.x, player.y, `満腹度+${amount}`, '#f59e0b');
    }
    // Herb Consumption
    else if (item.category === 'herb') {
      if (item.effectType === 'teleport') {
        // Teleport to random floor tile
        const floorTiles: Position[] = [];
        for (let y = 1; y < gridHeight - 1; y++) {
          for (let x = 1; x < gridWidth - 1; x++) {
            if (
              grid[y][x] !== 'WALL' &&
              (x !== player.x || y !== player.y) &&
              !updatedEnemies.some((enemy) => enemy.x === x && enemy.y === y)
            ) {
              floorTiles.push({ x, y });
            }
          }
        }
        const randPos = floorTiles[Math.floor(Math.random() * floorTiles.length)];
        if (randPos) {
          updatedPlayer.x = randPos.x;
          updatedPlayer.y = randPos.y;
          addLog(`🌱 高飛び草の力で別の場所へワープした！`, 'item');
          addFloatingText(randPos.x, randPos.y, `WARP!`, '#38bdf8');
        } else {
          addLog(`${item.name}を使ったが、移動できる場所がなかった。`, 'warning');
        }
      } else {
        const heal = item.healAmount || 30;
        const actualHeal = Math.min(updatedPlayer.maxHp - updatedPlayer.hp, heal);
        if (updatedPlayer.hp >= updatedPlayer.maxHp && item.name === '弟切草') {
          updatedPlayer.maxHp += 3;
          updatedPlayer.hp += 3;
          addLog(`${item.name} を飲んだ！ 最大HPが 3 増加した！`, 'item');
          addFloatingText(player.x, player.y, `MAX HP+3`, '#fbbf24');
        } else {
          updatedPlayer.hp = Math.min(updatedPlayer.maxHp, updatedPlayer.hp + heal);
          addLog(`${item.name} を飲んだ！ HPが ${actualHeal} 回復した！`, 'item');
          addFloatingText(player.x, player.y, `HP+${actualHeal}`, '#22c55e');
        }
      }
    }
    // Scroll Usage
    else if (item.category === 'scroll') {
      if (item.effectType === 'light_scroll') {
        setIsFullyIlluminated(true);
        addLog(`📜 あかりの巻物を使った！ フロア全体が明るく照らし出された！`, 'item');
      } else if (item.effectType === 'confuse_scroll') {
        updatedEnemies = updatedEnemies.map((e) => ({ ...e, isConfused: true, confuseTurns: 3 }));
        addLog(`🌀 混乱の巻物を使った！ 敵全員が混乱状態になった！`, 'item');
      } else if (item.effectType === 'explosion_scroll') {
        // Deals 30 damage to surrounding enemies
        updatedEnemies = updatedEnemies.map((e) => {
          if (Math.abs(e.x - player.x) <= 2 && Math.abs(e.y - player.y) <= 2) {
            addFloatingText(e.x, e.y, `-30`, '#ef4444');
            return { ...e, hp: e.hp - 30 };
          }
          return e;
        }).filter((e) => e.hp > 0);
        addLog(`💥 爆発の巻物を使った！ 周囲に大爆発が巻き起こった！`, 'item');
      }
    }
    // Wand Usage (Swing straight ahead)
    else if (item.category === 'wand') {
      let remainingCharges = (item.charges || 1) - 1;
      if (remainingCharges > 0) {
        // Keep wand with 1 fewer charges
        updatedInventory = inventory.map((invItem, idx) =>
          idx === itemIndex ? { ...invItem, charges: remainingCharges } : invItem
        );
      }

      // Trace line in facing direction for target enemy
      let dx = 0;
      let dy = 0;
      if (player.facing === 'up') dy = -1;
      if (player.facing === 'down') dy = 1;
      if (player.facing === 'left') dx = -1;
      if (player.facing === 'right') dx = 1;

      let targetEnemyIndex = -1;
      let cx = player.x + dx;
      let cy = player.y + dy;

      while (cx >= 0 && cx < gridWidth && cy >= 0 && cy < gridHeight && grid[cy]?.[cx] !== 'WALL') {
        const found = updatedEnemies.findIndex((e) => e.x === cx && e.y === cy && e.hp > 0);
        if (found !== -1) {
          targetEnemyIndex = found;
          break;
        }
        cx += dx;
        cy += dy;
      }

      if (targetEnemyIndex !== -1) {
        const targetE = updatedEnemies[targetEnemyIndex];
        if (item.effectType === 'sleep_wand') {
          updatedEnemies[targetEnemyIndex] = { ...targetE, isAsleep: true, sleepTurns: 2 };
          addLog(`🪄 睡眠の杖を振った！ ${targetE.name} は眠ってしまった！`, 'item');
          addFloatingText(targetE.x, targetE.y, `SLEEP!`, '#38bdf8');
        } else if (item.effectType === 'swap_wand') {
          const oldPX = player.x;
          const oldPY = player.y;
          updatedPlayer.x = targetE.x;
          updatedPlayer.y = targetE.y;
          updatedEnemies[targetEnemyIndex] = { ...targetE, x: oldPX, y: oldPY };
          addLog(`🔄 場所替えの杖を振った！ ${targetE.name} と位置が入れ替わった！`, 'item');
        } else if (item.effectType === 'knockback_wand') {
          // Blowback enemy 4 tiles
          let kx = targetE.x;
          let ky = targetE.y;
          for (let k = 0; k < 4; k++) {
            const nextX = kx + dx;
            const nextY = ky + dy;
            const blocked =
              nextX <= 0 ||
              nextX >= gridWidth - 1 ||
              nextY <= 0 ||
              nextY >= gridHeight - 1 ||
              grid[nextY]?.[nextX] === 'WALL' ||
              (nextX === updatedPlayer.x && nextY === updatedPlayer.y) ||
              updatedEnemies.some((enemy) =>
                enemy.id !== targetE.id && enemy.x === nextX && enemy.y === nextY
              );
            if (blocked) break;
            kx = nextX;
            ky = nextY;
          }
          updatedEnemies[targetEnemyIndex] = { ...targetE, x: kx, y: ky, hp: targetE.hp - 5 };
          addLog(`💨 吹き飛ばしの杖を振った！ ${targetE.name} を吹っ飛ばした！`, 'item');
          addFloatingText(kx, ky, `-5`, '#fbbf24');
        }
      } else {
        addLog(`🪄 杖を振ったが魔法の光は空を切った。`, 'info');
      }
    }
    else if (item.category === 'pot') {
      if (item.spriteKey === 'healing_pot') {
        const heal = item.healAmount || 45;
        const actualHeal = Math.min(updatedPlayer.maxHp - updatedPlayer.hp, heal);
        updatedPlayer.hp = Math.min(updatedPlayer.maxHp, updatedPlayer.hp + heal);
        addLog(`${item.name}を使った！ HPが ${actualHeal} 回復した！`, 'item');
        addFloatingText(player.x, player.y, `HP+${actualHeal}`, '#22c55e');
      }
    }
    else if (item.category === 'utility') {
      if (item.spriteKey === 'ring') {
        updatedPlayer.def += 1;
        addLog(`${item.name}を装備した。防御力が1上がった！`, 'item');
        showToast('防御力が1上がった！');
      } else if (item.spriteKey === 'bell') {
        updatedPlayer.gold += 10;
        addLog(`${item.name}が輝き、10Gを得た。`, 'item');
      } else {
        updatedInventory = inventory;
        addLog(`${item.name}は使えない。投げる道具として使おう。`, 'info');
      }
    }

    updatedEnemies = updatedEnemies.filter((enemy) => enemy.hp > 0);
    const defeatedBoss = enemies.find((enemy) => enemy.isBoss && !updatedEnemies.some((nextEnemy) => nextEnemy.id === enemy.id));
    if (defeatedBoss && finishFinalBoss(defeatedBoss, updatedPlayer)) {
      setInventory(updatedInventory);
      setEnemies(updatedEnemies);
      return;
    }
    if (defeatedBoss) updatedGrid = revealBossStairs(defeatedBoss, grid);

    setInventory(updatedInventory);
    setPlayer(updatedPlayer);
    setEnemies(updatedEnemies);
    setGameState('PLAYING');

    processTurnEnd(updatedPlayer, updatedEnemies, updatedGrid, gridWidth, gridHeight, rooms, isFullyIlluminated);
  };

  // Throw Item
  const handleThrowItem = (itemIndex: number, direction: Direction = player.facing) => {
    if (itemIndex < 0 || itemIndex >= inventory.length) return;

    const itemToThrow = inventory[itemIndex];
    const updatedInventory = inventory.filter((_, idx) => idx !== itemIndex);
    setInventory(updatedInventory);

    let dx = 0;
    let dy = 0;
    if (direction === 'up') dy = -1;
    if (direction === 'down') dy = 1;
    if (direction === 'left') dx = -1;
    if (direction === 'right') dx = 1;

    let cx = player.x + dx;
    let cy = player.y + dy;
    let landingX = player.x;
    let landingY = player.y;
    let targetEnemyIndex = -1;

    for (let step = 0; step < 8; step++) {
      if (cx < 0 || cx >= gridWidth || cy < 0 || cy >= gridHeight || grid[cy]?.[cx] === 'WALL') {
        break;
      }
      landingX = cx;
      landingY = cy;
      const found = enemies.findIndex((e) => e.x === cx && e.y === cy && e.hp > 0);
      if (found !== -1) {
        targetEnemyIndex = found;
        break;
      }
      cx += dx;
      cy += dy;
    }

    let updatedEnemies = [...enemies];
    if (targetEnemyIndex !== -1) {
      const targetE = updatedEnemies[targetEnemyIndex];
      const isBomb = itemToThrow.spriteKey === 'bomb' || itemToThrow.effectType === 'explosion_scroll';
      const damage = isBomb ? 30 : itemToThrow.spriteKey === 'arrow' ? 14 : 8;
      const remainingHp = targetE.hp - damage;

      addLog(`${itemToThrow.name} を投げつけた！ ${targetE.name}に ${damage} のダメージ！`, 'item');
      addFloatingText(targetE.x, targetE.y, `-${damage}`, '#fbbf24', isBomb ? 'explosion' : 'arrow');
      if (isBomb) {
        updatedEnemies = updatedEnemies.map((enemy) => {
          if (enemy.id === targetE.id || Math.abs(enemy.x - targetE.x) + Math.abs(enemy.y - targetE.y) > 1) return enemy;
          addFloatingText(enemy.x, enemy.y, '-30', '#ef4444', 'explosion');
          return { ...enemy, hp: enemy.hp - 30 };
        });
      }

      if (remainingHp <= 0) {
        addLog(`${targetE.name}を倒した！`, 'combat');
        updatedEnemies = updatedEnemies.filter((enemy) => enemy.hp > 0 && enemy.id !== targetE.id);
      } else {
        updatedEnemies = updatedEnemies.map((enemy) => enemy.id === targetE.id ? { ...enemy, hp: remainingHp } : enemy);
      }
      updatedEnemies = updatedEnemies.filter((enemy) => enemy.hp > 0);
    } else {
      // Land item on floor
      setItems((prev) => [...prev, { ...itemToThrow, x: landingX, y: landingY }]);
      addFloatingText(landingX, landingY, '', '#ffffff', 'arrow');
      addLog(`${itemToThrow.name} を投げた。床に落ちた。`, 'info');
    }

    const defeatedBoss = enemies.find((enemy) => enemy.isBoss && !updatedEnemies.some((nextEnemy) => nextEnemy.id === enemy.id));
    if (defeatedBoss && finishFinalBoss(defeatedBoss, player)) {
      setEnemies(updatedEnemies);
      return;
    }
    const updatedGrid = defeatedBoss ? revealBossStairs(defeatedBoss, grid) : grid;
    setEnemies(updatedEnemies);
    setGameState('PLAYING');

    processTurnEnd(player, updatedEnemies, updatedGrid, gridWidth, gridHeight, rooms, isFullyIlluminated);
  };

  const handleThrowDirection = (direction: Direction) => {
    if (pendingThrowIndex === null) return;
    setPlayer((current) => ({ ...current, facing: direction }));
    handleThrowItem(pendingThrowIndex, direction);
    setPendingThrowIndex(null);
  };

  // Drop Item on floor
  const handleDropItem = (itemIndex: number) => {
    if (itemIndex < 0 || itemIndex >= inventory.length) return;

    const itemToDrop = inventory[itemIndex];
    setInventory((prev) => prev.filter((_, idx) => idx !== itemIndex));
    setItems((prev) => [...prev, { ...itemToDrop, x: player.x, y: player.y }]);

    addLog(`${itemToDrop.name} を足元に置いた。`, 'info');
    setGameState('PLAYING');

    processTurnEnd(player, enemies, grid, gridWidth, gridHeight, rooms, isFullyIlluminated);
  };

  const handleAdvanceFloor = () => {
    setGameState('PLAYING');
    setupFloor(floor + 1, player);
  };

  // Keyboard Controls (Desktop Support)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (gameState === 'THROW_SELECT') {
        const directionByKey: Record<string, Direction> = {
          ArrowUp: 'up', w: 'up', W: 'up', ArrowDown: 'down', s: 'down', S: 'down',
          ArrowLeft: 'left', a: 'left', A: 'left', ArrowRight: 'right', d: 'right', D: 'right',
        };
        const direction = directionByKey[e.key];
        if (direction) {
          e.preventDefault();
          handleThrowDirection(direction);
        } else if (e.key === 'Escape') {
          setPendingThrowIndex(null);
          setGameState('PLAYING');
        }
        return;
      }
      if (gameState !== 'PLAYING') return;
      if (e.repeat) return;

      if (e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W') {
        e.preventDefault();
        handleMove('up');
      } else if (e.key === 'ArrowDown' || e.key === 's' || e.key === 'S') {
        e.preventDefault();
        handleMove('down');
      } else if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') {
        e.preventDefault();
        handleMove('left');
      } else if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') {
        e.preventDefault();
        handleMove('right');
      } else if (e.key === ' ' || e.key === 'Enter') {
        e.preventDefault();
        handleWaitTurn();
      } else if (e.key === 'i' || e.key === 'I' || e.key === 'e' || e.key === 'E') {
        e.preventDefault();
        setGameState('INVENTORY');
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [gameState, handleMove, handleThrowDirection]);

  // Clean floating text expiration
  useEffect(() => {
    const timer = setInterval(() => {
      const now = Date.now();
      setFloatingTexts((prev) => prev.filter((ft) => now - ft.createdAt < 1200));
    }, 300);
    return () => clearInterval(timer);
  }, []);

  const isStandingOnStairs = player.x === stairsPos.x && player.y === stairsPos.y;
  const areaName = floor === 30 ? '魔王の玉座' : floor < 10 ? '忘れられた地下迷宮' : floor < 20 ? '氷結の地下回廊' : floor < 30 ? '灼熱の魔境' : floor < 40 ? '未知の深層' : `${Math.floor((floor - 1) / 10) * 10}階層の深淵`;

  useEffect(() => {
    if (gameState === 'TITLE' || grid.length === 0) return;
    try {
      localStorage.setItem('neko-dungeon-save', JSON.stringify({ version: 1, floor, player, inventory, enemies, items, traps, grid, gridWidth, gridHeight, stairsPos, rooms, exploredGrid, turnCount, cleared30, bestFloor }));
    } catch {
      // Progress records remain intact if browser storage is unavailable.
    }
  }, [gameState, floor, player, inventory, enemies, items, traps, grid, gridWidth, gridHeight, stairsPos, rooms, exploredGrid, turnCount, cleared30, bestFloor]);

  return (
    <div className="w-full h-[100dvh] bg-slate-950 text-slate-100 flex flex-col overflow-hidden font-sans">
      {/* 1. Title Screen */}
      {gameState === 'TITLE' && <TitleScreen onStartGame={handleStartGame} bestFloor={bestFloor} onContinue={localStorage.getItem('neko-dungeon-save') ? handleResumeGame : undefined} />}

      {/* 2. Playing / Main Game View */}
      {gameState !== 'TITLE' && (
        <div className="w-full h-[100dvh] flex flex-col max-w-5xl mx-auto relative overflow-hidden bg-slate-900">
          {/* Top HUD */}
          <HUD
            player={player}
            floor={floor}
            areaName={areaName}
            isMuted={isMuted}
            onToggleMute={handleToggleMute}
            onOpenLogs={() => setShowLogModal(true)}
            toastMessage={toastMessage}
            miniMap={
              <MiniMap
                grid={grid}
                width={gridWidth}
                height={gridHeight}
                exploredGrid={exploredGrid}
                visibleGrid={visibleGrid}
                playerPos={{ x: player.x, y: player.y }}
                stairsPos={stairsPos}
                enemies={enemies}
                items={items}
                traps={traps}
              />
            }
          />

          {/* Center Dungeon View */}
          <div className="flex-1 min-h-0 flex items-center justify-center p-1 overflow-hidden relative">
            <DungeonCanvas
              grid={grid}
              width={gridWidth}
              height={gridHeight}
              floor={floor}
              exploredGrid={exploredGrid}
              visibleGrid={visibleGrid}
              player={player}
              enemies={enemies}
              items={items}
              traps={traps}
              floatingTexts={floatingTexts}
              playerPose={playerPose}
              onTileClick={(pos) => {
                const dx = pos.x - player.x;
                const dy = pos.y - player.y;
                if (Math.abs(dx) + Math.abs(dy) === 1) {
                  if (dx === 1) handleMove('right');
                  if (dx === -1) handleMove('left');
                  if (dy === 1) handleMove('down');
                  if (dy === -1) handleMove('up');
                }
              }}
            />
          </div>

          {/* Bottom Controls Pad */}
          <ControlPad
            onMove={gameState === 'THROW_SELECT' ? handleThrowDirection : handleMove}
            onOpenInventory={() => setGameState('INVENTORY')}
            onStartThrow={() => setGameState('INVENTORY')}
            onWait={handleWaitTurn}
            onUseStairs={() => setGameState('STAIR_PROMPT')}
            isStandingOnStairs={isStandingOnStairs}
            inventoryCount={inventory.length}
            isChoosingThrow={gameState === 'THROW_SELECT'}
          />
        </div>
      )}

      {/* Modals & Dialogs */}
      {gameState === 'INVENTORY' && (
        <InventoryModal
          items={inventory}
          onUseItem={handleUseItem}
          onThrowItem={(itemIndex) => {
            setPendingThrowIndex(itemIndex);
            setGameState('THROW_SELECT');
          }}
          onDropItem={handleDropItem}
          onClose={() => setGameState('PLAYING')}
        />
      )}

      {showLogModal && (
        <MessageLogModal logs={logs} onClose={() => setShowLogModal(false)} />
      )}

      {gameState === 'STAIR_PROMPT' && (
        <StairModal
          currentFloor={floor}
          onConfirm={handleAdvanceFloor}
          onCancel={() => setGameState('PLAYING')}
        />
      )}

      {gameState === 'GAME_OVER' && (
        <GameOverModal player={player} floor={floor} onRestart={handleStartGame} />
      )}

      {gameState === 'GAME_CLEAR' && (
        <GameClearModal player={player} onContinue={() => { setGameState('PLAYING'); setupFloor(31, player); }} />
      )}
    </div>
  );
}
