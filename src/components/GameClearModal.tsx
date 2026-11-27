import React from 'react';
import { Trophy, Sparkles } from 'lucide-react';
import { Player } from '../types/game';

interface GameClearModalProps {
  player: Player;
  onContinue: () => void;
}

export const GameClearModal: React.FC<GameClearModalProps> = ({ player, onContinue }) => (
  <div className="fixed inset-0 z-50 bg-slate-950/90 backdrop-blur-md flex items-center justify-center p-4">
    <div className="bg-slate-900 border-2 border-amber-500/60 rounded-3xl w-full max-w-sm max-h-[90dvh] overflow-y-auto p-6 shadow-2xl flex flex-col items-center text-center gap-4">
      <div className="inline-flex items-center gap-2 px-3 py-1 bg-amber-500/20 border border-amber-500/40 rounded-full text-amber-300 text-xs font-bold">
        <Trophy size={16} /> 第一目標達成
      </div>
      <h2 className="text-3xl font-black text-amber-300">DUNGEON CLEAR!</h2>
      <div className="space-y-2 text-sm text-slate-200">
        <p>地下30階到達、おめでとう！</p>
        <p>君はついに、このダンジョンの最初の試練を突破した！</p>
        <p>しかし……この先には、まだ見ぬ階層が待ち受けている。</p>
        <p className="font-bold text-amber-300">冒険はまだ終わらない！</p>
      </div>
      <div className="w-full bg-slate-950/60 border border-amber-500/30 rounded-xl p-3 text-sm">
        Lv.{player.level}　HP {player.hp}/{player.maxHp}　{player.gold} G
      </div>
      <button onClick={onContinue} className="w-full py-3.5 bg-gradient-to-r from-amber-500 to-orange-600 text-slate-950 font-black rounded-xl flex items-center justify-center gap-2">
        <Sparkles size={20} />さらに冒険を続ける
      </button>
    </div>
  </div>
);
