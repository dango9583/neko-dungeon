import React from 'react';

interface StairModalProps {
  currentFloor: number;
  onConfirm: () => void;
  onCancel: () => void;
}

export const StairModal: React.FC<StairModalProps> = ({
  currentFloor,
  onConfirm,
  onCancel,
}) => {
  return (
    <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-slate-800 border border-slate-700 rounded-3xl w-full max-w-xs p-6 shadow-2xl flex flex-col items-center text-center gap-4 animate-in fade-in zoom-in-95 duration-200">
        <div className="w-16 h-16 bg-amber-500/20 text-amber-400 rounded-full flex items-center justify-center text-3xl border border-amber-500/30">
          🪜
        </div>

        <div>
          <h3 className="text-xl font-bold text-slate-100">階段を発見！</h3>
          <p className="text-sm text-slate-300 mt-2 font-medium">
            次の階 ({currentFloor + 1}階) へ進みますか？
          </p>
          {currentFloor + 1 === 5 && (
            <p className="text-xs text-rose-400 font-bold mt-1 animate-pulse">
              ⚠️ 次の階には強敵キング猫が待ち構えています！
            </p>
          )}
        </div>

        <div className="grid grid-cols-2 gap-3 w-full pt-2">
          <button
            onClick={onCancel}
            className="py-2.5 bg-slate-700 hover:bg-slate-600 text-slate-200 font-bold rounded-xl text-sm transition-colors"
          >
            いいえ
          </button>
          <button
            onClick={onConfirm}
            className="py-2.5 bg-gradient-to-r from-emerald-500 to-emerald-600 hover:from-emerald-400 hover:to-emerald-500 text-white font-bold rounded-xl text-sm shadow-lg shadow-emerald-900/30 active:scale-95 transition-all"
          >
            はい
          </button>
        </div>
      </div>
    </div>
  );
};
