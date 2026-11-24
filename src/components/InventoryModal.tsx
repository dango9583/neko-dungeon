import React from 'react';
import { Item } from '../types/game';
import { X, Package, Send, Trash2 } from 'lucide-react';
import { GAME_SPRITES, getSpriteBackgroundStyle, ITEM_SPRITES } from '../data/spriteAtlas';

interface InventoryModalProps {
  items: Item[];
  onUseItem: (itemIndex: number) => void;
  onThrowItem: (itemIndex: number) => void;
  onDropItem: (itemIndex: number) => void;
  onClose: () => void;
}

export const InventoryModal: React.FC<InventoryModalProps> = ({
  items,
  onUseItem,
  onThrowItem,
  onDropItem,
  onClose,
}) => {
  return (
    <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-slate-800 border border-slate-700 rounded-3xl w-full max-w-sm overflow-hidden shadow-2xl flex flex-col max-h-[85vh] animate-in fade-in zoom-in-95 duration-200">
        {/* Header */}
        <div className="bg-slate-900 px-5 py-4 border-b border-slate-700 flex items-center justify-between">
          <div className="flex items-center gap-2 text-amber-400 font-bold text-lg">
            <Package size={22} />
            <span>もちもの ({items.length}/8)</span>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-full bg-slate-800 text-slate-400 hover:text-white hover:bg-slate-700 transition-colors"
          >
            <X size={20} />
          </button>
        </div>

        {/* Content Body */}
        <div className="p-4 overflow-y-auto flex-1 flex flex-col gap-3">
          {items.length === 0 ? (
            <div className="py-12 text-center text-slate-400 flex flex-col items-center gap-2">
              <span className="text-4xl">🎒</span>
              <p className="text-sm">アイテムを持っていません。</p>
              <p className="text-xs text-slate-500">ダンジョンを探索して落ちているアイテムを拾おう！</p>
            </div>
          ) : (
            items.map((item, index) => {
              const sprite = GAME_SPRITES.items[item.spriteKey as keyof typeof GAME_SPRITES.items] ||
                GAME_SPRITES.items[ITEM_SPRITES[item.category]];
              const spriteScale = 38 / Math.max(sprite.width, sprite.height);
              let actionLabel = '使う';
              if (item.category === 'food') actionLabel = '食べる';
              if (item.category === 'wand') actionLabel = '振る';
              if (item.category === 'scroll') actionLabel = '読む';

              return (
                <div
                  key={`${item.id}_${index}`}
                  className="bg-slate-900/90 border border-slate-700/80 rounded-2xl p-3 flex flex-col gap-2.5 hover:border-amber-500/50 transition-all"
                >
                  <div className="flex items-start gap-3">
                    <div className="w-11 h-11 bg-[#262522] border border-[#4e4638] flex items-center justify-center shrink-0">
                      <span aria-label={item.name} style={getSpriteBackgroundStyle(sprite, spriteScale)} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="font-bold text-slate-100 text-sm flex items-center gap-1.5 flex-wrap">
                        <span>{item.name}</span>
                        {item.charges !== undefined && (
                          <span className="text-[10px] bg-sky-500/20 text-sky-300 border border-sky-500/30 px-1.5 py-0.2 rounded-md font-semibold">
                            [{item.charges}回]
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-slate-400 mt-0.5 leading-snug">
                        {item.description}
                      </p>
                    </div>
                  </div>

                  {/* Actions for Item */}
                  <div className="grid grid-cols-3 gap-2 border-t border-slate-800 pt-2">
                    <button
                      onClick={() => onUseItem(index)}
                      className="bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 font-bold py-1.5 px-2 rounded-xl text-xs shadow active:scale-95 transition-all text-center"
                    >
                      {actionLabel}
                    </button>

                    <button
                      onClick={() => onThrowItem(index)}
                      className="bg-slate-700 hover:bg-slate-600 text-sky-300 font-bold py-1.5 px-2 rounded-xl text-xs flex items-center justify-center gap-1 active:scale-95 transition-all"
                    >
                      <Send size={12} />
                      <span>投げる</span>
                    </button>

                    <button
                      onClick={() => onDropItem(index)}
                      className="bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-slate-200 font-medium py-1.5 px-2 rounded-xl text-xs flex items-center justify-center gap-1 active:scale-95 transition-all border border-slate-700"
                    >
                      <Trash2 size={12} />
                      <span>足元へ置く</span>
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Footer */}
        <div className="bg-slate-900/80 p-3 border-t border-slate-700 text-center">
          <button
            onClick={onClose}
            className="w-full py-2 bg-slate-700 hover:bg-slate-600 text-slate-200 font-semibold rounded-xl text-sm transition-colors"
          >
            閉じる
          </button>
        </div>
      </div>
    </div>
  );
};
