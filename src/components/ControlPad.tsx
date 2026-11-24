import React from 'react';
import { ArrowUp, ArrowDown, ArrowLeft, ArrowRight, Footprints } from 'lucide-react';
import { Direction } from '../types/game';
import { GAME_SPRITES, getSpriteBackgroundStyle, SpriteRect } from '../data/spriteAtlas';

interface ControlPadProps {
  onMove: (dir: Direction) => void;
  onOpenInventory: () => void;
  onStartThrow: () => void;
  onWait: () => void;
  onUseStairs: () => void;
  isStandingOnStairs: boolean;
  inventoryCount: number;
  isChoosingThrow?: boolean;
}

function buttonArt(sprite: SpriteRect): React.CSSProperties {
  return getSpriteBackgroundStyle(sprite, 1.1);
}

export const ControlPad: React.FC<ControlPadProps> = ({
  onMove,
  onOpenInventory,
  onStartThrow,
  onWait,
  onUseStairs,
  isStandingOnStairs,
  inventoryCount,
  isChoosingThrow = false,
}) => {
  return (
    <div className="w-full bg-[#17191d] border-t border-[#51473a] p-2 flex flex-col gap-2 max-w-md mx-auto shrink-0 select-none">
      {/* Upper Action Bar (No attack button; bump-to-attack is active!) */}
      <div className="grid grid-cols-3 gap-2">
        <button
          onClick={onOpenInventory}
          aria-label={`道具を開く、${inventoryCount}個所持`}
          className="relative bg-[#302a24] hover:bg-[#41372d] active:scale-95 text-amber-100 font-bold py-2 px-2 border border-[#67553b] flex items-center justify-center gap-1.5 transition-all"
        >
          <span style={buttonArt(GAME_SPRITES.ui.buttonItems)} aria-hidden="true" />
          <span className="absolute -top-1 -right-1 px-1 text-[9px] font-black bg-[#dfb94f] text-[#29221b]">{inventoryCount}</span>
        </button>

        <button
          onClick={onStartThrow}
          disabled={inventoryCount === 0}
          aria-label="投げる道具を選ぶ"
          className="bg-[#252c31] hover:bg-[#334048] disabled:opacity-40 disabled:pointer-events-none active:scale-95 text-sky-100 font-bold py-2 px-2 border border-[#526b73] flex items-center justify-center gap-1.5 transition-all"
        >
          <span style={buttonArt(GAME_SPRITES.ui.buttonThrow)} aria-hidden="true" />
        </button>

        {isStandingOnStairs ? (
          <button
            onClick={onUseStairs}
            aria-label="階段を下りる"
            className="bg-[#26342a] hover:bg-[#314332] active:scale-95 text-emerald-100 font-bold py-2 px-2 border border-[#5e8051] flex items-center justify-center gap-1.5 transition-all"
          >
            <Footprints size={18} aria-hidden="true" />
            <span className="text-xs">階段へ</span>
          </button>
        ) : (
          <button
            onClick={onWait}
            aria-label="1ターン足踏みする"
            className="bg-[#292824] hover:bg-[#37352f] active:scale-95 text-slate-200 font-bold py-2 px-2 border border-[#62553f] flex items-center justify-center gap-1.5 transition-all"
            title="1ターン足踏み待機"
          >
            <span style={buttonArt(GAME_SPRITES.ui.buttonWait)} aria-hidden="true" />
          </button>
        )}
      </div>

      {/* Touch D-Pad */}
      <div className="flex justify-center items-center py-0.5">
        <div className="relative w-40 h-40 grid grid-cols-3 grid-rows-3 gap-1 p-1 bg-[#222326] border border-[#4b443a]">
          <div />
          <button
            onClick={() => onMove('up')}
            className="bg-[#383632] hover:bg-[#514638] active:bg-[#bd6739] text-amber-200 rounded-sm flex items-center justify-center transition-transform active:scale-95 border border-[#675b48]"
            aria-label="上移動"
          >
            <ArrowUp size={28} strokeWidth={3} />
          </button>
          <div />

          <button
            onClick={() => onMove('left')}
            className="bg-[#383632] hover:bg-[#514638] active:bg-[#bd6739] text-amber-200 rounded-sm flex items-center justify-center transition-transform active:scale-95 border border-[#675b48]"
            aria-label="左移動"
          >
            <ArrowLeft size={28} strokeWidth={3} />
          </button>

          <button
            onClick={onWait}
            className="bg-[#35302a] border border-[#80623d] rounded-sm flex items-center justify-center text-amber-200 active:bg-[#bd6739] transition-colors"
            title="足踏み待機"
          >
            <Footprints size={20} aria-hidden="true" />
          </button>

          <button
            onClick={() => onMove('right')}
            className="bg-[#383632] hover:bg-[#514638] active:bg-[#bd6739] text-amber-200 rounded-sm flex items-center justify-center transition-transform active:scale-95 border border-[#675b48]"
            aria-label="右移動"
          >
            <ArrowRight size={28} strokeWidth={3} />
          </button>

          <div />
          <button
            onClick={() => onMove('down')}
            className="bg-[#383632] hover:bg-[#514638] active:bg-[#bd6739] text-amber-200 rounded-sm flex items-center justify-center transition-transform active:scale-95 border border-[#675b48]"
            aria-label="下移動"
          >
            <ArrowDown size={28} strokeWidth={3} />
          </button>
          <div />
        </div>
      </div>
      {isChoosingThrow && <div className="text-center text-xs font-bold text-amber-200">投げる方向を選んでください</div>}
    </div>
  );
};
