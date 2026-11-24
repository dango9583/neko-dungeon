import { Direction, EnemyType, ItemCategory } from '../types/game';

export type SpriteSheetKey = 'logo' | 'player' | 'enemies' | 'terrain' | 'stairs' | 'items' | 'effects' | 'ui' | 'legacy';

export interface SpriteRect {
  x: number;
  y: number;
  width: number;
  height: number;
  sheet?: SpriteSheetKey;
}

export type PlayerPose = 'idle' | 'move' | 'attack';

export const SPRITE_ATLAS_URL = '/assets/neko-dungeon-sheet-02-transparent.png';

export const SPRITE_SHEETS: Record<SpriteSheetKey, string> = {
  logo: SPRITE_ATLAS_URL,
  player: SPRITE_ATLAS_URL,
  enemies: SPRITE_ATLAS_URL,
  terrain: SPRITE_ATLAS_URL,
  stairs: SPRITE_ATLAS_URL,
  items: SPRITE_ATLAS_URL,
  effects: SPRITE_ATLAS_URL,
  ui: SPRITE_ATLAS_URL,
  legacy: SPRITE_ATLAS_URL,
};

const sprite = (x: number, y: number, width: number, height: number): SpriteRect => ({
  sheet: 'legacy',
  x,
  y,
  width,
  height,
});

const cachedAtlases = new Map<SpriteSheetKey, HTMLImageElement>();

export function loadSpriteAtlas(sheet: SpriteSheetKey = 'legacy'): HTMLImageElement {
  let atlas = cachedAtlases.get(sheet);
  if (!atlas) {
    atlas = new Image();
    atlas.src = SPRITE_SHEETS[sheet];
    cachedAtlases.set(sheet, atlas);
  }
  return atlas;
}

export function getSpriteSheetUrl(spriteRect: SpriteRect): string {
  return SPRITE_SHEETS[spriteRect.sheet || 'legacy'];
}

export function getSpriteBackgroundStyle(spriteRect: SpriteRect, scale: number): React.CSSProperties {
  return {
    display: 'inline-block',
    width: spriteRect.width * scale,
    height: spriteRect.height * scale,
    flexShrink: 0,
    backgroundImage: `url(${getSpriteSheetUrl(spriteRect)})`,
    backgroundSize: `${1536 * scale}px ${1024 * scale}px`,
    backgroundPosition: `${-spriteRect.x * scale}px ${-spriteRect.y * scale}px`,
    backgroundRepeat: 'no-repeat',
    imageRendering: 'pixelated',
  };
}

export const GAME_SPRITES = {
  tiles: {
    stoneFloor: sprite(20, 50, 64, 64),
    sandFloor: sprite(96, 50, 64, 64),
    earthFloor: sprite(173, 50, 64, 64),
    crackedFloor: sprite(20, 191, 64, 64),
    mossFloor: sprite(20, 120, 64, 64),
    water: sprite(252, 120, 64, 64),
    lava: sprite(252, 191, 64, 64),
    stoneWall: sprite(423, 49, 68, 80),
    stairs: sprite(906, 50, 64, 80),
    trap: sprite(1057, 126, 68, 68),
    door: sprite(1138, 48, 68, 72),
    chest: sprite(1057, 126, 68, 68),
  },
  player: {
    idle: {
      down: sprite(30, 310, 70, 70),
      up: sprite(340, 310, 60, 70),
      left: sprite(138, 310, 70, 70),
      right: sprite(230, 310, 70, 70),
    },
    move: {
      down: sprite(30, 410, 55, 72),
      up: sprite(340, 410, 55, 72),
      left: sprite(138, 410, 48, 72),
      right: sprite(230, 410, 55, 72),
    },
    attack: {
      down: sprite(28, 520, 75, 68),
      up: sprite(340, 520, 65, 68),
      left: sprite(230, 520, 75, 68),
      right: sprite(230, 520, 75, 68),
    },
  },
  enemies: {
    slime: sprite(468, 310, 65, 62),
    mouse: sprite(682, 310, 70, 62),
    goblin: sprite(750, 310, 65, 62),
    mushroom: sprite(820, 310, 68, 62),
    bat: sprite(894, 310, 70, 62),
    ghost: sprite(980, 310, 70, 62),
    mandrake: sprite(455, 400, 65, 68),
    bee: sprite(553, 400, 65, 68),
    snail: sprite(655, 400, 65, 68),
    ferret: sprite(730, 400, 65, 68),
    boar: sprite(810, 400, 94, 68),
    golem: sprite(950, 400, 70, 68),
    mage_cat: sprite(465, 500, 72, 68),
    turtle: sprite(550, 500, 75, 68),
    crab: sprite(645, 500, 70, 68),
    eyeball: sprite(760, 500, 70, 68),
    shadow: sprite(865, 500, 75, 68),
    skeleton: sprite(965, 500, 65, 68),
  },
  bosses: {
    king_neko: sprite(1104, 310, 180, 130),
    demon_neko: sprite(1290, 310, 230, 130),
    flame_neko: sprite(1290, 460, 230, 135),
    ice_neko: sprite(1100, 460, 190, 135),
    thunder_neko: sprite(1290, 460, 230, 135),
    dark_neko: sprite(1290, 310, 230, 130),
  },
  items: {
    onigiri: sprite(25, 650, 60, 50),
    fish: sprite(95, 650, 66, 50),
    meat: sprite(170, 650, 68, 50),
    herb: sprite(260, 650, 58, 50),
    berry: sprite(372, 650, 60, 50),
    honey: sprite(437, 650, 60, 50),
    bread: sprite(509, 650, 66, 50),
    healing_pot: sprite(25, 730, 64, 62),
    empty_pot: sprite(100, 730, 62, 62),
    scroll: sprite(170, 730, 66, 62),
    warp_scroll: sprite(170, 730, 66, 62),
    wand: sprite(315, 730, 66, 62),
    key: sprite(390, 730, 66, 62),
    bell: sprite(460, 730, 66, 62),
    ring: sprite(530, 730, 62, 62),
    bomb: sprite(25, 810, 62, 62),
    arrow: sprite(92, 810, 62, 62),
    book: sprite(390, 810, 66, 62),
    charm: sprite(460, 810, 66, 62),
  },
  effects: {
    slash: sprite(635, 650, 62, 58),
    arrow: sprite(710, 650, 62, 58),
    blueMagic: sprite(780, 650, 62, 58),
    redMagic: sprite(865, 650, 62, 58),
    heal: sprite(950, 650, 62, 58),
    explosion: sprite(635, 720, 62, 58),
    fire: sprite(710, 720, 62, 58),
    ice: sprite(785, 720, 62, 58),
    lightning: sprite(855, 720, 62, 58),
    smoke: sprite(930, 720, 62, 58),
    hit: sprite(635, 810, 62, 58),
    critical: sprite(710, 810, 62, 58),
    status: sprite(785, 810, 62, 58),
    dispel: sprite(855, 810, 62, 58),
    warp: sprite(930, 810, 62, 58),
  },
  ui: {
    heartFull: sprite(1050, 660, 58, 54),
    heartHalf: sprite(1115, 660, 58, 54),
    heartEmpty: sprite(1180, 660, 58, 54),
    hungerFull: sprite(1050, 730, 58, 54),
    hungerHalf: sprite(1115, 730, 58, 54),
    hungerEmpty: sprite(1180, 730, 58, 54),
    minimapUnexplored: sprite(1330, 660, 58, 54),
    minimapExplored: sprite(1400, 660, 58, 54),
    minimapPlayer: sprite(1468, 660, 58, 54),
    minimapEnemy: sprite(1330, 730, 58, 54),
    minimapItem: sprite(1400, 730, 58, 54),
    minimapStairs: sprite(1468, 730, 58, 54),
    minimapBoss: sprite(1330, 800, 58, 54),
    minimapTrap: sprite(1400, 800, 58, 54),
    minimapDoor: sprite(1468, 800, 58, 54),
    minimapDown: sprite(1080, 800, 58, 54),
    minimapUp: sprite(1145, 800, 58, 54),
    floorBadge: sprite(1210, 800, 58, 54),
    buttonMove: sprite(1025, 930, 66, 36),
    buttonItems: sprite(1095, 930, 66, 36),
    buttonThrow: sprite(1165, 930, 66, 36),
    buttonWait: sprite(1232, 930, 66, 36),
    messageWindow: sprite(370, 930, 300, 82),
    logo: sprite(20, 920, 330, 100),
  },
} as const;

export const ENEMY_SPRITES: Record<EnemyType, keyof typeof GAME_SPRITES.enemies> = {
  slime_cat: 'slime',
  stray_dog: 'mouse',
  black_cat: 'mage_cat',
  wild_boar: 'boar',
  ghost: 'ghost',
  goblin: 'goblin',
  mushroom: 'mushroom',
  bat: 'bat',
  mandrake: 'mandrake',
  bee: 'bee',
  snail: 'snail',
  ferret: 'ferret',
  golem: 'golem',
  mage_cat: 'mage_cat',
  turtle: 'turtle',
  crab: 'crab',
  eyeball: 'eyeball',
  shadow: 'shadow',
  skeleton: 'skeleton',
  king_neko: 'mage_cat',
  demon_neko: 'mage_cat',
  flame_neko: 'mage_cat',
  ice_neko: 'mage_cat',
  thunder_neko: 'mage_cat',
  dark_neko: 'mage_cat',
};

export const BOSS_SPRITES = {
  king_neko: GAME_SPRITES.bosses.king_neko,
  demon_neko: GAME_SPRITES.bosses.demon_neko,
  flame_neko: GAME_SPRITES.bosses.flame_neko,
  ice_neko: GAME_SPRITES.bosses.ice_neko,
  thunder_neko: GAME_SPRITES.bosses.thunder_neko,
  dark_neko: GAME_SPRITES.bosses.dark_neko,
} as const;

export const ITEM_SPRITES: Record<ItemCategory, keyof typeof GAME_SPRITES.items> = {
  food: 'onigiri',
  herb: 'herb',
  wand: 'wand',
  scroll: 'scroll',
  pot: 'healing_pot',
  utility: 'key',
};

export function getPlayerSprite(direction: Direction, pose: PlayerPose = 'idle'): SpriteRect {
  return GAME_SPRITES.player[pose][direction];
}
