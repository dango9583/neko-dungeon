export type Position = {
  x: number;
  y: number;
};

export type Direction = 'up' | 'down' | 'left' | 'right';

export type TileType = 'WALL' | 'FLOOR' | 'STAIRS';

export type Grid = TileType[][];

export type BossType = 'king_neko' | 'demon_neko' | 'flame_neko' | 'ice_neko' | 'thunder_neko' | 'dark_neko';

export type EnemyType =
  | 'slime_cat' | 'stray_dog' | 'black_cat' | 'wild_boar' | 'ghost'
  | 'goblin' | 'mushroom' | 'bat' | 'mandrake' | 'bee' | 'snail' | 'ferret'
  | 'golem' | 'mage_cat' | 'turtle' | 'crab' | 'eyeball' | 'shadow' | 'skeleton'
  | BossType;

export type EnemyBehavior = 'chaser' | 'wanderer' | 'charger' | 'ghost_pass' | 'ranged' | 'boss';
export type StatusEffect = 'poison' | 'sleep' | 'confusion' | 'paralysis' | 'slow';

export interface Enemy {
  id: string;
  type: EnemyType;
  name: string;
  x: number;
  y: number;
  hp: number;
  maxHp: number;
  atk: number;
  def: number;
  goldReward: number;
  expReward: number;
  facing: Direction;
  color: string;
  avatarIcon: string;
  behavior: EnemyBehavior;
  isBoss?: boolean;
  isAsleep?: boolean;
  sleepTurns?: number;
  isConfused?: boolean;
  confuseTurns?: number;
  status?: StatusEffect[];
}

export type ItemCategory = 'food' | 'herb' | 'wand' | 'scroll' | 'pot' | 'utility';

export interface Item {
  id: string;
  name: string;
  category: ItemCategory;
  description: string;
  x: number;
  y: number;
  icon: string;
  spriteKey?: string;
  charges?: number; // for wands
  healAmount?: number;
  fullnessAmount?: number;
  effectType?: 'heal' | 'max_hp' | 'teleport' | 'sleep_wand' | 'knockback_wand' | 'swap_wand' | 'explosion_scroll' | 'light_scroll' | 'confuse_scroll';
  containedItems?: Item[]; // for pots
  potCapacity?: number;
}

export interface Player {
  x: number;
  y: number;
  hp: number;
  maxHp: number;
  fullness: number;
  maxFullness: number;
  atk: number;
  def: number;
  gold: number;
  level: number;
  exp: number;
  expToNext: number;
  facing: Direction;
  status?: StatusEffect[];
}

export interface LogMessage {
  id: string;
  text: string;
  type: 'info' | 'combat' | 'item' | 'stairs' | 'level' | 'boss' | 'warning';
  timestamp: number;
}

export type GameState =
  | 'TITLE'
  | 'PLAYING'
  | 'STAIR_PROMPT'
  | 'INVENTORY'
  | 'THROW_SELECT'
  | 'GAME_OVER'
  | 'GAME_CLEAR';

export interface FloatingText {
  id: string;
  x: number;
  y: number;
  text: string;
  color: string;
  createdAt: number;
  effectSprite?: string;
  duration?: number;
}

export interface Trap {
  id: string;
  x: number;
  y: number;
  kind: 'spikes' | 'pit';
  revealed: boolean;
  triggered: boolean;
}
