import React from 'react';
import { RotateCcw, Skull, Coins, Award } from 'lucide-react';
import { Player } from '../types/game';

interface GameOverModalProps {
  player: Player;
  floor: number;
  onRestart: () => void;
}

export const GameOverModal: React.FC<GameOverModalProps> = ({
  player,
  floor,
  onRestart,
}) => {
  return (
    <div className="fixed inset-0 z-50 bg-slate-950/90 backdrop-blur-md flex items-center justify-center p-4">
      <div className="bg-slate-900 border-2 border-rose-500/40 rounded-3xl w-full max-w-sm p-6 shadow-2xl flex flex-col items-center text-center gap-5 animate-in fade-in zoom-in-95 duration-200">
        <div className="w-20 h-20 bg-rose-500/20 text-rose-500 rounded-full flex items-center justify-center border-2 border-rose-500/40 shadow-inner">
          <Skull size={44} />
        </div>

        <div>
          <h2 className="text-3xl font-black tracking-wider text-rose-500 drop-shadow">
            GAME OVER
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            力尽きて倒れてしまった…！
          </p>
        </div>

        {/* Stats Summary */}
        <div className="w-full bg-slate-950/60 border border-slate-800 rounded-2xl p-4 grid grid-cols-2 gap-3 text-left">
          <div>
            <span className="text-[10px] text-slate-400 block">到達階層</span>
            <span className="text-sm font-bold text-amber-300">{floor} 階</span>
          </div>
          <div>
            <span className="text-[10px] text-slate-400 block">到達レベル</span>
            <span className="text-sm font-bold text-sky-300">Lv.{player.level}</span>
          </div>
          <div>
            <span className="text-[10px] text-slate-400 block">獲得ゴールド</span>
            <span className="text-sm font-bold text-yellow-400">{player.gold} G</span>
          </div>
          <div>
            <span className="text-[10px] text-slate-400 block">最終攻撃力</span>
            <span className="text-sm font-bold text-rose-300">{player.atk}</span>
          </div>
        </div>

        <button
          onClick={onRestart}
          className="w-full py-3.5 bg-gradient-to-r from-rose-600 via-rose-500 to-rose-600 hover:from-rose-500 hover:to-rose-400 text-white font-bold text-base rounded-2xl shadow-xl shadow-rose-900/40 active:scale-95 transition-all flex items-center justify-center gap-2 border border-rose-400/30"
        >
          <RotateCcw size={20} />
          <span>もう一度挑戦</span>
        </button>
      </div>
    </div>
  );
};
