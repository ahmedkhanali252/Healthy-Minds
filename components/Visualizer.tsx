import React from 'react';
import { AgentStatus } from '../types';

interface VisualizerProps {
  status: AgentStatus;
}

export const Visualizer: React.FC<VisualizerProps> = ({ status }) => {
  return (
    <div className="relative w-64 h-64 flex items-center justify-center">
      {/* Outer Glow Ring */}
      <div className={`absolute inset-0 rounded-full border border-red-500/10 transition-all duration-1000 ${
        status === AgentStatus.SPEAKING ? 'scale-125 opacity-40' : 'scale-100 opacity-0'
      }`}></div>
      
      {/* Main Orb Container */}
      <div className={`relative w-48 h-48 rounded-full flex items-center justify-center transition-all duration-700 ${
        status === AgentStatus.IDLE ? 'scale-90 grayscale opacity-40' : 'scale-100'
      }`}>
        
        {/* Animated Gradient Core */}
        <div className={`absolute inset-0 rounded-full bg-gradient-to-tr from-[#E31E24]/20 via-transparent to-[#064E3B]/20 animate-spin-slow blur-xl ${
            status === AgentStatus.IDLE ? 'hidden' : 'block'
        }`}></div>

        {/* Central Physical Sphere */}
        <div className={`relative w-36 h-36 rounded-full bg-white flex items-center justify-center overflow-hidden border transition-all duration-500 shadow-xl ${
            status === AgentStatus.SPEAKING ? 'border-red-500/40' : 
            status === AgentStatus.THINKING ? 'border-emerald-500/40' : 'border-slate-100'
        }`}>
          
          {/* Internal Audio Bars */}
          <div className="flex items-end gap-1.5 h-16">
            {[...Array(12)].map((_, i) => (
              <div
                key={i}
                className={`w-1.5 rounded-full bg-gradient-to-t from-[#E31E24] to-red-400/50 transition-all duration-300 ${
                  status === AgentStatus.SPEAKING ? 'animate-bounce' : 
                  status === AgentStatus.LISTENING ? 'h-6 animate-pulse' : 'h-2 opacity-20'
                }`}
                style={{
                  height: status === AgentStatus.SPEAKING ? `${Math.random() * 100}%` : undefined,
                  animationDelay: `${i * 0.1}s`,
                  animationDuration: '0.6s'
                }}
              />
            ))}
          </div>

          {/* Thinking Spinner */}
          {status === AgentStatus.THINKING && (
            <div className="absolute inset-0 border-4 border-t-[#064E3B] border-r-transparent border-b-[#E31E24]/20 border-l-transparent rounded-full animate-spin"></div>
          )}
        </div>
      </div>

      <style>{`
        @keyframes spin-slow {
          from { transform: rotate(0deg); }
          to { transform: rotate(3600deg); }
        }
        .animate-spin-slow {
          animation: spin-slow 120s linear infinite;
        }
      `}</style>
    </div>
  );
};