import React from 'react';
import { CheckCircle2 } from 'lucide-react';

interface StepCardProps {
  stepNumber: number;
  title: string;
  isActive: boolean;
  isCompleted: boolean;
  children: React.ReactNode;
}

export const StepCard: React.FC<StepCardProps> = ({ stepNumber, title, isActive, isCompleted, children }) => {
  return (
    <div className={`
      relative w-full transition-all duration-500 rounded-3xl border
      ${isActive 
        ? 'glass-panel border-cyan-500/30 shadow-[0_0_30px_-10px_rgba(6,182,212,0.3)] scale-100 opacity-100' 
        : isCompleted 
          ? 'bg-slate-900/40 border-green-500/20 opacity-80'
          : 'bg-slate-900/40 border-slate-700/30 opacity-50 grayscale'
      }
    `}>
      {/* Header */}
      <div className="flex items-center p-6 border-b border-slate-700/50">
        <div className={`
          flex items-center justify-center w-10 h-10 rounded-full mr-4 font-bold text-lg
          ${isCompleted ? 'bg-green-500/20 text-green-400' : isActive ? 'bg-cyan-500 text-slate-900' : 'bg-slate-700 text-slate-400'}
        `}>
          {isCompleted ? <CheckCircle2 className="w-6 h-6" /> : stepNumber}
        </div>
        <h2 className={`text-xl font-bold ${isActive ? 'text-white' : 'text-slate-400'}`}>
          {title}
        </h2>
      </div>
      
      {/* Content */}
      <div className={`p-6 ${!isActive && !isCompleted ? 'pointer-events-none' : ''}`}>
        {children}
      </div>
    </div>
  );
};