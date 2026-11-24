import React from 'react';
import { LogMessage } from '../types/game';
import { X, Scroll } from 'lucide-react';

interface MessageLogModalProps {
  logs: LogMessage[];
  onClose: () => void;
}

export const MessageLogModal: React.FC<MessageLogModalProps> = ({ logs, onClose }) => {
  return (
    <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-slate-800 border border-slate-700 rounded-3xl w-full max-w-sm overflow-hidden shadow-2xl flex flex-col h-[75vh] animate-in fade-in zoom-in-95 duration-200">
        {/* Header */}
        <div className="bg-slate-900 px-5 py-4 border-b border-slate-700 flex items-center justify-between">
          <div className="flex items-center gap-2 text-sky-400 font-bold text-lg">
            <Scroll size={22} />
            <span>冒険ログ</span>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-full bg-slate-800 text-slate-400 hover:text-white hover:bg-slate-700 transition-colors"
          >
            <X size={20} />
          </button>
        </div>

        {/* Log List */}
        <div className="p-4 overflow-y-auto flex-1 flex flex-col-reverse gap-2 font-mono text-xs">
          {logs.length === 0 ? (
            <p className="text-center text-slate-500 py-8">まだログはありません。</p>
          ) : (
            logs.map((log) => {
              let badgeColor = 'text-slate-300';
              if (log.type === 'combat') badgeColor = 'text-rose-300';
              if (log.type === 'item') badgeColor = 'text-amber-300';
              if (log.type === 'level') badgeColor = 'text-emerald-300 font-bold';
              if (log.type === 'stairs') badgeColor = 'text-sky-300';
              if (log.type === 'boss') badgeColor = 'text-purple-300 font-bold';

              return (
                <div
                  key={log.id}
                  className="bg-slate-900/60 p-2.5 rounded-xl border border-slate-700/50 flex items-start gap-2"
                >
                  <span className={`${badgeColor} leading-snug flex-1`}>{log.text}</span>
                </div>
              );
            })
          )}
        </div>

        {/* Footer */}
        <div className="bg-slate-900/80 p-3 border-t border-slate-700">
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
