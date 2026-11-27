import { BossType, EnemyType, EnemyBehavior, ItemCategory } from '../types/game';

export interface EnemyTemplate {
  type: EnemyType;
  name: string;
  maxHp: number;
  atk: number;
  def: number;
  goldMin: number;
  goldMax: number;
  expReward: number;
  color: string;
  avatarIcon: string;
  description: string;
  behavior: EnemyBehavior;
  isBoss?: boolean;
}

function makeEnemy(
  type: EnemyType,
  name: string,
  maxHp: number,
  atk: number,
  def: number,
  goldMin: number,
  goldMax: number,
  expReward: number,
  behavior: EnemyBehavior = 'chaser',
  isBoss = false
): EnemyTemplate {
  return {
    type,
    name,
    maxHp,
    atk,
    def,
    goldMin,
    goldMax,
    expReward,
    color: isBoss ? '#ef8551' : '#879a81',
    avatarIcon: '',
    description: name,
    behavior,
    isBoss,
  };
}

export const ENEMY_TEMPLATES: Record<EnemyType, EnemyTemplate> = {
  slime_cat: makeEnemy('slime_cat', 'スライム', 18, 5, 0, 4, 9, 8, 'wanderer'),
  stray_dog: makeEnemy('stray_dog', 'ネズミ', 22, 7, 0, 6, 12, 10, 'chaser'),
  goblin: makeEnemy('goblin', 'ゴブリン', 32, 9, 1, 10, 18, 15),
  mushroom: makeEnemy('mushroom', 'キノコ', 28, 8, 1, 8, 16, 14, 'wanderer'),
  bat: makeEnemy('bat', 'コウモリ', 27, 9, 0, 8, 15, 15, 'ranged'),
  ghost: makeEnemy('ghost', 'おばけ', 34, 11, 1, 12, 20, 20, 'ghost_pass'),
  mandrake: makeEnemy('mandrake', 'マンドラゴラ', 40, 12, 2, 16, 25, 24, 'wanderer'),
  bee: makeEnemy('bee', 'ハチ', 36, 13, 1, 15, 24, 24, 'ranged'),
  snail: makeEnemy('snail', 'カタツムリ', 48, 11, 4, 15, 24, 27),
  ferret: makeEnemy('ferret', 'イタチ', 46, 15, 2, 18, 30, 30, 'chaser'),
  wild_boar: makeEnemy('wild_boar', 'イノシシ', 62, 18, 3, 24, 38, 38, 'charger'),
  golem: makeEnemy('golem', 'ゴーレム', 78, 18, 5, 30, 45, 44),
  mage_cat: makeEnemy('mage_cat', '魔法ネコ', 55, 20, 2, 28, 44, 46, 'ranged'),
  turtle: makeEnemy('turtle', 'カメ', 60, 14, 6, 20, 35, 34),
  crab: makeEnemy('crab', 'カニ', 57, 17, 3, 24, 38, 38),
  eyeball: makeEnemy('eyeball', '目玉', 48, 21, 1, 24, 42, 42, 'ranged'),
  shadow: makeEnemy('shadow', 'シャドウ', 64, 22, 2, 35, 52, 50, 'ghost_pass'),
  skeleton: makeEnemy('skeleton', 'スケルトン', 72, 21, 4, 32, 50, 48),
  black_cat: makeEnemy('black_cat', '黒猫', 48, 16, 3, 30, 45, 32),
  king_neko: makeEnemy('king_neko', '王ネコ', 100, 12, 1, 180, 260, 110, 'boss', true),
  demon_neko: makeEnemy('demon_neko', '魔王ネコ', 135, 15, 2, 240, 340, 150, 'boss', true),
  flame_neko: makeEnemy('flame_neko', '炎のネコ', 175, 18, 3, 300, 420, 180, 'boss', true),
  ice_neko: makeEnemy('ice_neko', '氷のネコ', 215, 20, 4, 360, 500, 220, 'boss', true),
  thunder_neko: makeEnemy('thunder_neko', '雷のネコ', 255, 23, 4, 420, 600, 260, 'boss', true),
  dark_neko: makeEnemy('dark_neko', '闇のネコ', 300, 26, 5, 500, 720, 320, 'boss', true),
};

export interface ItemTemplate {
  name: string;
  category: ItemCategory;
  description: string;
  icon: string;
  spriteKey: string;
  charges?: number;
  healAmount?: number;
  fullnessAmount?: number;
  effectType?: 'heal' | 'max_hp' | 'teleport' | 'sleep_wand' | 'knockback_wand' | 'swap_wand' | 'explosion_scroll' | 'light_scroll' | 'confuse_scroll';
  potCapacity?: number;
}

export const ITEM_TEMPLATES: Record<string, ItemTemplate> = {
  onigiri: {
    name: 'おにぎり',
    category: 'food',
    description: 'ほかほかのおにぎり。満腹度を50回復する。',
    icon: '🍙',
    spriteKey: 'onigiri',
    fullnessAmount: 50,
  },
  grilled_fish: {
    name: '焼き魚',
    category: 'food',
    description: '香ばしい絶品魚。満腹度を100全回復する。',
    icon: '🐟',
    spriteKey: 'fish',
    fullnessAmount: 100,
  },
  bread: {
    name: 'パン', category: 'food', description: '香ばしいパン。満腹度を40回復する。', icon: '🥖', spriteKey: 'bread', fullnessAmount: 40,
  },
  meat: {
    name: '焼き肉', category: 'food', description: '力がつく焼き肉。満腹度を75回復する。', icon: '🥩', spriteKey: 'meat', fullnessAmount: 75,
  },
  berry: {
    name: 'ベリー', category: 'food', description: '甘酸っぱいベリー。満腹度を25回復する。', icon: '🍒', spriteKey: 'berry', fullnessAmount: 25,
  },
  honey: {
    name: 'ハチミツ', category: 'food', description: '濃厚なハチミツ。HPと満腹度を少し回復する。', icon: '🍯', spriteKey: 'honey', fullnessAmount: 35, healAmount: 8,
  },
  herb_heal: {
    name: '薬草',
    category: 'herb',
    description: '緑色の薬草。HPを30回復する。',
    icon: '🌿',
    spriteKey: 'herb',
    healAmount: 30,
    effectType: 'heal',
  },
  herb_otogiri: {
    name: '弟切草',
    category: 'herb',
    description: '鋭い効き目の薬草。HPを60回復する（満タン時は最大HP+3）。',
    icon: '☘️',
    spriteKey: 'herb',
    healAmount: 60,
    effectType: 'heal',
  },
  herb_teleport: {
    name: '高飛び草',
    category: 'herb',
    description: '不思議なハーブ。飲むか投げつけると別の場所へワープする！',
    icon: '🌱',
    spriteKey: 'herb',
    effectType: 'teleport',
  },
  wand_sleep: {
    name: '睡眠の杖',
    category: 'wand',
    description: '魔法の杖。当たった敵を数ターン眠らせる。',
    icon: '🪄',
    spriteKey: 'wand',
    charges: 4,
    effectType: 'sleep_wand',
  },
  wand_knockback: {
    name: '吹き飛ばしの杖',
    category: 'wand',
    description: '強風を放つ杖。敵を遠くへ吹き飛ばす。',
    icon: '💨',
    spriteKey: 'wand',
    charges: 4,
    effectType: 'knockback_wand',
  },
  wand_swap: {
    name: '場所替えの杖',
    category: 'wand',
    description: '直線上の敵と自分の位置を入れ替える。危険な場所からの脱出に！',
    icon: '🔄',
    spriteKey: 'wand',
    charges: 3,
    effectType: 'swap_wand',
  },
  scroll_light: {
    name: 'あかりの巻物',
    category: 'scroll',
    description: '魔法の巻物。現在のフロア全体のマップと階段を明るく照らし出す！',
    icon: '📜',
    spriteKey: 'scroll',
    effectType: 'light_scroll',
  },
  scroll_confuse: {
    name: '混乱の巻物',
    category: 'scroll',
    description: '混乱の呪文。部屋にいる敵全員を混乱させ、お互いを攻撃させる。',
    icon: '🌀',
    spriteKey: 'scroll',
    effectType: 'confuse_scroll',
  },
  scroll_explosion: {
    name: '爆発の巻物',
    category: 'scroll',
    description: '強烈な爆風を起こし、周囲の敵に30ダメージを与える。',
    icon: '💥',
    spriteKey: 'scroll',
    effectType: 'explosion_scroll',
  },
  pot_storage: {
    name: '保存の壺',
    category: 'pot',
    description: '中にアイテムを入れて持ち歩ける魔法の壺。（容量: 4）',
    icon: '🏺',
    spriteKey: 'empty_pot',
    potCapacity: 4,
  },
  healing_pot: {
    name: '回復の壺', category: 'pot', description: 'HPを回復する不思議な壺。', icon: '🏺', spriteKey: 'healing_pot', healAmount: 45,
  },
  golden_bell: {
    name: '金の鈴', category: 'utility', description: '猫のお守りになる鈴。', icon: '🔔', spriteKey: 'bell',
  },
  ring: {
    name: '守りの指輪', category: 'utility', description: '身につけると守りが固くなる指輪。', icon: '💍', spriteKey: 'ring',
  },
  potion_small: { name: '小回復ポーション', category: 'herb', description: 'HPを20回復する。', icon: '🧪', spriteKey: 'herb', healAmount: 20, effectType: 'heal' },
  potion_medium: { name: '中回復ポーション', category: 'herb', description: 'HPを40回復する。', icon: '⚗️', spriteKey: 'herb', healAmount: 40, effectType: 'heal' },
  potion_large: { name: '大回復ポーション', category: 'herb', description: 'HPを65回復する。', icon: '🧴', spriteKey: 'herb', healAmount: 65, effectType: 'heal' },
  arrows: {
    name: '木の矢', category: 'utility', description: '投げると前方の敵にダメージ。', icon: '➶', spriteKey: 'arrow',
  },
  bomb: {
    name: '爆弾', category: 'scroll', description: '周囲の敵を巻き込む爆弾。', icon: '💣', spriteKey: 'bomb', effectType: 'explosion_scroll',
  },
};

export interface FloorConfig {
  floorNumber: number;
  width: number;
  height: number;
  minRooms: number;
  maxRooms: number;
  enemyTypes: EnemyType[];
  enemyCount: number;
  itemCount: number;
  isBossFloor?: boolean;
  bossType?: BossType;
}

const BOSS_ROTATION: BossType[] = ['king_neko', 'demon_neko', 'flame_neko', 'ice_neko', 'thunder_neko', 'dark_neko'];
const ENEMY_TIERS: EnemyType[][] = [
  ['slime_cat', 'stray_dog'],
  ['slime_cat', 'stray_dog', 'goblin', 'mushroom', 'bat'],
  ['goblin', 'mushroom', 'bat', 'mandrake', 'bee', 'snail'],
  ['mandrake', 'bee', 'snail', 'ferret', 'wild_boar', 'ghost'],
  ['ferret', 'wild_boar', 'ghost', 'golem', 'mage_cat', 'turtle', 'crab', 'eyeball', 'shadow', 'skeleton'],
];

export function getFloorConfig(floorNumber: number): FloorConfig {
  const depth = Math.max(1, Math.floor(floorNumber));
  const tier = Math.min(ENEMY_TIERS.length - 1, Math.floor((depth - 1) / 5));
  const isBossFloor = depth % 5 === 0;
  return {
    floorNumber: depth,
    width: Math.min(28, 16 + Math.floor((depth - 1) / 2)),
    height: Math.min(28, 16 + Math.floor((depth - 1) / 2)),
    minRooms: Math.min(7, 3 + Math.floor((depth - 1) / 5)),
    maxRooms: Math.min(8, 4 + Math.floor((depth - 1) / 5)),
    enemyTypes: ENEMY_TIERS[tier],
    enemyCount: isBossFloor ? 0 : Math.min(12, 3 + Math.floor((depth - 1) / 2)),
    itemCount: Math.min(7, 4 + Math.floor((depth - 1) / 6)),
    isBossFloor,
    bossType: isBossFloor ? BOSS_ROTATION[(depth / 5 - 1) % BOSS_ROTATION.length] : undefined,
  };
}

export const INITIAL_PLAYER = {
  hp: 100,
  maxHp: 100,
  fullness: 100,
  maxFullness: 100,
  atk: 10,
  def: 2,
  gold: 0,
  level: 1,
  exp: 0,
  expToNext: 20,
  facing: 'down' as const,
};
