import React, { useEffect } from 'react';
import { X, CheckCircle, AlertCircle } from 'lucide-react';

export default function Toast({ message, type = 'success', onClose }) {
  useEffect(() => {
    const timer = setTimeout(() => {
      onClose();
    }, 4500);
    return () => clearTimeout(timer);
  }, [onClose]);

  const isSuccess = type === 'success';

  return (
    <div 
      className={`fixed bottom-6 right-6 flex items-center gap-3 px-4 py-3 rounded-xl shadow-2xl transition-all duration-300 animate-bounce-short ${
        isSuccess 
          ? 'bg-emerald-950/90 text-emerald-200 border border-emerald-500/30' 
          : 'bg-rose-950/90 text-rose-200 border border-rose-500/30'
      } backdrop-blur-md z-50 max-w-sm`}
    >
      {isSuccess ? (
        <CheckCircle className="w-5 h-5 text-emerald-400 flex-shrink-0" />
      ) : (
        <AlertCircle className="w-5 h-5 text-rose-400 flex-shrink-0" />
      )}
      <div className="text-sm font-medium leading-tight flex-1">{message}</div>
      <button 
        onClick={onClose} 
        className="p-1 rounded-lg hover:bg-white/10 transition-colors text-slate-400 hover:text-white"
        aria-label="Close notification"
      >
        <X className="w-4 h-4" />
      </button>
    </div>
  );
}
