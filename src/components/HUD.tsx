import React from 'react';
import { Player } from '../types/game';
import { Volume2, VolumeX, Coins } from 'lucide-react';
import { GAME_SPRITES, getSpriteBackgroundStyle, SpriteRect } from '../data/spriteAtlas';

interface HUDProps {
  player: Player;
  floor: number;
  areaName: string;
  isMuted: boolean;
  onToggleMute: () => void;
  onOpenLogs?: () => void;
  miniMap?: React.ReactNode;
  toastMessage?: string;
}

export const HUD: React.FC<HUDProps> = ({
  player,
  floor,
  areaName,
  isMuted,
  onToggleMute,
  onOpenLogs,
  miniMap,
  toastMessage,
}) => {
  const hpPercent = Math.max(0, Math.min(100, (player.hp / player.maxHp) * 100));
  const fullnessPercent = Math.max(0, Math.min(100, (player.fullness / player.maxFullness) * 100));
  const iconStyle = (sprite: SpriteRect, size: number): React.CSSProperties => {
    return getSpriteBackgroundStyle(sprite, size / Math.max(sprite.width, sprite.height));
  };

  return (
    <div className="w-full bg-[#17191d] border-b border-[#51473a] px-3 py-2 text-slate-100 flex flex-col gap-2 shrink-0">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          {miniMap}
          <div className="px-2 py-1 bg-[#29251f] border border-[#86704e] text-amber-200 font-black text-sm leading-none">{floor}F</div>
          <div className="hidden sm:block text-[11px] text-slate-400 truncate max-w-36">{areaName}</div>
          <div className="text-xs font-semibold text-slate-300">Lv.{player.level} <span className="text-slate-500">{player.exp}/{player.expToNext}</span></div>
          <div className="flex items-center gap-1 text-xs text-yellow-200 font-bold"><Coins size={13} /><span>{player.gold} G</span></div>
        </div>

        <div className="flex items-center gap-2">
          {onOpenLogs && (
            <button
              onClick={onOpenLogs}
              className="px-2 py-1 bg-[#29251f] border border-[#65533b] text-xs font-medium text-slate-200"
            >
              <span>ログ</span>
            </button>
          )}
          <button
            onClick={onToggleMute}
            className="p-1.5 bg-slate-700/80 hover:bg-slate-600 rounded-lg text-slate-300 transition-colors"
            title={isMuted ? '音声をオン' : '音声をオフ'}
          >
            {isMuted ? <VolumeX size={16} /> : <Volume2 size={16} />}
          </button>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3 text-xs">
        <div className="flex flex-col gap-1">
          <div className="flex items-center justify-between text-[11px] font-bold text-rose-200">
            <span className="flex items-center gap-1"><span style={iconStyle(GAME_SPRITES.ui.heartFull, 16)} />HP</span>
            <span>{player.hp}/{player.maxHp}</span>
          </div>
          <div className="h-2 bg-black/70 overflow-hidden border border-[#5c4943]">
            <div
              className={`h-full transition-all duration-300 ${
                hpPercent > 50
                  ? 'bg-emerald-500'
                  : hpPercent > 25
                  ? 'bg-amber-500'
                  : 'bg-rose-600 animate-pulse'
              }`}
              style={{ width: `${hpPercent}%` }}
            />
          </div>
        </div>

        <div className="flex flex-col gap-1">
          <div className="flex items-center justify-between text-[11px] font-bold text-amber-200">
            <span className="flex items-center gap-1"><span style={iconStyle(GAME_SPRITES.ui.hungerFull, 16)} />満腹度</span>
            <span>{player.fullness}/{player.maxFullness}</span>
          </div>
          <div className="h-2 bg-black/70 overflow-hidden border border-[#66573a]">
            <div
              className={`h-full transition-all duration-300 ${
                fullnessPercent > 30 ? 'bg-amber-400' : 'bg-rose-500 animate-pulse'
              }`}
              style={{ width: `${fullnessPercent}%` }}
            />
          </div>
        </div>
      </div>

      {toastMessage && (
        <div className="min-h-7 flex items-center px-3 text-[11px] font-bold text-amber-100 bg-[#221f1b] border border-[#725936]">
          {toastMessage}
        </div>
      )}

    </div>
  );
};
