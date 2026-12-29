import React from 'react';
import { Sparkles } from 'lucide-react';

interface LogoProps {
  className?: string;
  size?: 'sm' | 'md' | 'lg';
  showTagline?: boolean;
}

export const HinataLogo: React.FC<LogoProps> = ({ className = '', size = 'md', showTagline = false }) => {
  const dim = size === 'sm' ? 'w-9 h-9' : size === 'lg' ? 'w-16 h-16' : 'w-12 h-12';
  const textClass = size === 'sm' ? 'text-base' : size === 'lg' ? 'text-3xl' : 'text-xl sm:text-2xl';

  return (
    <div className={`flex items-center gap-3 ${className}`}>
      <div className={`${dim} rounded-2xl bg-gradient-to-br from-[#fff1d0] via-[#f6d48f] to-[#e39a4b] p-0.5 shadow-[0_0_20px_rgba(246,212,143,0.35)] shrink-0 relative overflow-hidden`}>
        <div className="w-full h-full rounded-[14px] overflow-hidden bg-[#0a0908]">
          <img
            src="/assets/aistudio/hinata_logo_under_500kb_39c6cb41.jpg"
            alt="Hinata Logo"
            className="w-full h-full object-cover scale-110 hover:scale-100 transition-transform duration-300"
          />
        </div>
      </div>
      <div className="flex flex-col min-w-0">
        <div className={`font-display font-extrabold tracking-tight text-white flex items-center gap-1.5 ${textClass}`}>
          <span>hinata</span>
          <span className="inline-block w-2 h-2 rounded-full bg-[#f6d48f] shadow-[0_0_8px_#f6d48f]" />
        </div>
        {showTagline && (
          <span className="text-xs text-[#f6d48f] font-semibold tracking-wide truncate">
            Smarter Solar. Brighter Tomorrow.
          </span>
        )}
      </div>
    </div>
  );
};
