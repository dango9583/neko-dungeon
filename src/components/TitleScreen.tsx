import React from 'react';
import { Play, Sparkles, Compass, EyeOff, ShieldAlert } from 'lucide-react';
import { GAME_SPRITES, getSpriteBackgroundStyle } from '../data/spriteAtlas';
import titleArtPath from '../assets/images/タイトル_猫ダンジョン_ChatGPT 画像 2026年10月13日 21_20_08.jpg';

interface TitleScreenProps {
  onStartGame: () => void;
  bestFloor: number;
  onContinue?: () => void;
}

export const TitleScreen: React.FC<TitleScreenProps> = ({ onStartGame, bestFloor, onContinue }) => {
  return (
    <div className="w-full h-[100dvh] bg-[#101115] text-slate-100 flex flex-col items-center justify-between p-4 max-w-xl mx-auto select-none overflow-y-auto">
      {/* Top Branding Header */}
      <div className="w-full text-center pt-3 pb-1 flex flex-col items-center">
        <div className="inline-flex items-center gap-1.5 px-3 py-0.5 bg-[#29251f] border border-[#746047] text-amber-200 text-xs font-bold mb-1.5">
          <span
            aria-hidden="true"
            style={getSpriteBackgroundStyle(GAME_SPRITES.ui.minimapPlayer, 0.38)}
          />
          <span>本格ターン制ダンジョン探索ローグライク</span>
        </div>
        <h1 className="text-3xl font-black text-amber-300">NEKO DUNGEON</h1>
        <p className="mt-2 text-lg font-bold text-white">地下30階を目指せ！</p>
        <p className="text-sm text-amber-200">30階到達で第一目標達成</p>
        <p className="mt-1 text-xs font-bold text-sky-200">BEST SCORE：最高到達階 {bestFloor}F</p>
        <p className="text-xs text-slate-400">GOAL：30F ダンジョン制覇</p>
      </div>

      <div className="w-full max-w-[420px] h-[min(36vh,420px)] min-h-[200px] flex items-center justify-center overflow-hidden border border-[#3c2857] bg-[#090713] p-1">
        <img
          src={titleArtPath}
          alt="猫とダンジョン、紫色の魔法陣を描いたタイトル画像"
          className="w-full h-full object-contain"
        />
      </div>

      <div className="w-full max-w-[420px] text-center py-3 border-y border-[#403831]">
        <p className="text-sm text-[#d0c4ad]">猫と歩く、果てのない石造りの迷宮</p>
        <p className="text-xs text-slate-500 mt-1">5階ごとに待ち受けるボスを越えて、深層を目指せ。</p>
      </div>

      {/* Rules & Strategy Lore */}
      <div className="w-full max-w-[420px] bg-[#1a1b1e] border border-[#393538] p-3 space-y-1.5 text-xs text-slate-300 my-1.5">
        <h3 className="font-bold text-amber-300 flex items-center gap-1 text-xs border-b border-slate-800 pb-1">
          <Sparkles size={14} />
          ローグライクの探索のコツ
        </h3>
        <ul className="space-y-1 text-slate-300 leading-snug">
          <li className="flex items-start gap-1.5">
            <EyeOff size={13} className="text-amber-400 shrink-0 mt-0.5" />
            <span><strong>完全な霧と視界:</strong> 角を曲がるまで何がいるか分からない恐怖！</span>
          </li>
          <li className="flex items-start gap-1.5">
            <Compass size={13} className="text-amber-400 shrink-0 mt-0.5" />
            <span><strong>体当たり攻撃:</strong> 敵のいる方向へ移動すると攻撃！</span>
          </li>
          <li className="flex items-start gap-1.5">
            <ShieldAlert size={13} className="text-amber-400 shrink-0 mt-0.5" />
            <span><strong>道具を駆使:</strong> 杖で敵を眠らせたり、巻物で切り抜けよう！</span>
          </li>
        </ul>
      </div>

      {/* Action Button */}
      <div className="w-full py-3 space-y-1.5">
        {onContinue && <button onClick={onContinue} className="w-full max-w-[420px] py-2 text-sm font-bold text-sky-200 border border-sky-700">保存データから再開</button>}
        <button
          onClick={onStartGame}
          className="w-full max-w-[420px] bg-[#a94d28] hover:bg-[#bd6337] text-white font-black text-lg py-3.5 px-6 active:scale-98 transition-all flex items-center justify-center gap-2 border border-[#e39a56]"
        >
          <Play size={22} className="fill-slate-950" />
          <span>ダンジョンへ潜る</span>
        </button>
        <p className="text-[10px] text-center text-slate-500">
          PC: 矢印キー / WASD (移動・攻撃) · I (道具) · Space (足踏み)
        </p>
      </div>
    </div>
  );
};
