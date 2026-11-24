import React from 'react';
import { Trophy, RotateCcw, Sparkles, Heart } from 'lucide-react';
import { Player } from '../types/game';
import bossArtPath from '../assets/images/king_neko_boss_1791110999324.jpg';

interface GameClearModalProps {
  player: Player;
  onRestart: () => void;
}

export const GameClearModal: React.FC<GameClearModalProps> = ({ player, onRestart }) => {
  const [imgError, setImgError] = React.useState(false);

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/90 backdrop-blur-md flex items-center justify-center p-4">
      <div className="bg-slate-900 border-2 border-amber-500/60 rounded-3xl w-full max-w-sm p-6 shadow-2xl flex flex-col items-center text-center gap-4 animate-in fade-in zoom-in-95 duration-200">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-amber-500/20 border border-amber-500/40 rounded-full text-amber-300 text-xs font-bold animate-pulse">
          <Trophy size={14} />
          <span>キング猫を撃破！</span>
        </div>

        <div>
          <h2 className="text-3xl font-black tracking-wider bg-gradient-to-r from-amber-300 via-yellow-400 to-amber-500 bg-clip-text text-transparent drop-shadow">
            GAME CLEAR
          </h2>
          <p className="text-xs text-amber-200 mt-1 font-medium">
            おめでとう！猫のダンジョンを完全制覇した！
          </p>
        </div>

        {/* Boss Portrait Card */}
        <div className="w-28 h-28 rounded-2xl overflow-hidden border-2 border-amber-400 shadow-lg relative bg-slate-800 shrink-0 my-1">
          {!imgError ? (
            <img
              src={bossArtPath}
              alt="King Neko Defeated"
              referrerPolicy="no-referrer"
              onError={() => setImgError(true)}
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-4xl bg-amber-950">
              👑🐈
            </div>
          )}
        </div>

        {/* Victory Stats */}
        <div className="w-full bg-slate-950/60 border border-amber-500/30 rounded-2xl p-3.5 grid grid-cols-2 gap-2 text-left">
          <div>
            <span className="text-[10px] text-slate-400 block">最終レベル</span>
            <span className="text-sm font-bold text-amber-300">Lv.{player.level}</span>
          </div>
          <div>
            <span className="text-[10px] text-slate-400 block">残りHP</span>
            <span className="text-sm font-bold text-rose-400">{player.hp}/{player.maxHp}</span>
          </div>
          <div>
            <span className="text-[10px] text-slate-400 block">獲得ゴールド</span>
            <span className="text-sm font-bold text-yellow-300">{player.gold} G</span>
          </div>
          <div>
            <span className="text-[10px] text-slate-400 block">最終攻撃力</span>
            <span className="text-sm font-bold text-amber-300">{player.atk}</span>
          </div>
        </div>

        <button
          onClick={onRestart}
          className="w-full py-3.5 bg-gradient-to-r from-amber-500 via-orange-500 to-amber-600 hover:from-amber-400 hover:to-orange-400 text-slate-950 font-black text-base rounded-2xl shadow-xl shadow-amber-500/30 active:scale-95 transition-all flex items-center justify-center gap-2 border border-amber-300/50"
        >
          <RotateCcw size={20} />
          <span>もう一度遊ぶ</span>
        </button>
      </div>
    </div>
  );
};
