"use client";

import { Sparkles } from "lucide-react";

interface AIInsightsButtonProps {
  onClick: () => void;
  count?: number;
}

export function AIInsightsButton({ onClick, count = 0 }: AIInsightsButtonProps) {
  return (
    <button
      onClick={onClick}
      className="fixed bottom-8 right-8 z-40 bg-gradient-to-r from-purple-600 to-indigo-600 text-white p-4 rounded-full shadow-2xl hover:shadow-purple-500/50 hover:scale-110 transition-all duration-300 group"
      aria-label="Open AI Insights"
    >
      <div className="relative">
        <Sparkles className="w-6 h-6 group-hover:rotate-12 transition-transform" />
        {count > 0 && (
          <span className="absolute -top-2 -right-2 bg-red-500 text-white text-xs font-bold rounded-full w-5 h-5 flex items-center justify-center animate-pulse">
            {count}
          </span>
        )}
      </div>
    </button>
  );
}
