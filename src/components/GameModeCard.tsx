import React from 'react';
import { ArrowRight } from 'lucide-react';
import { cn } from '../lib/cn';

interface GameModeCardProps {
  title: string;
  subtitle: string;
  badgeText?: string;
  icon: React.ReactNode;
  accent?: 'gold' | 'violet' | 'sky' | 'emerald';
  onClick: () => void;
}

export const GameModeCard: React.FC<GameModeCardProps> = ({
  title,
  subtitle,
  badgeText,
  icon,
  accent = 'violet',
  onClick,
}) => {
  const accentMap = {
    gold: 'border-[#FFD54A]/45 hover:border-[#FFD54A]',
    violet: 'border-[#8B5CF6]/40 hover:border-[#8B5CF6]',
    sky: 'border-sky-400/35 hover:border-sky-400',
    emerald: 'border-emerald-400/35 hover:border-emerald-400',
  };

  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        'group flex w-full cursor-pointer items-center justify-between gap-3 rounded-2xl border bg-[#191D30] p-4 text-left transition-all hover:bg-[#22263B] active:scale-[0.99]',
        accentMap[accent],
      )}
    >
      <div className="flex items-center gap-3.5">
        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#22263B] text-[#FFD54A]">
          {icon}
        </div>
        <div>
          <div className="flex items-center gap-2">
            <h3 className="font-display text-base font-bold text-[#F8FAFC]">{title}</h3>
            {badgeText && (
              <span className="rounded-full bg-[#22263B] px-2 py-0.5 text-[10px] font-bold tracking-wide text-[#FFD54A] uppercase">
                {badgeText}
              </span>
            )}
          </div>
          <p className="mt-0.5 text-xs text-[#A1A6BB]">{subtitle}</p>
        </div>
      </div>
      <ArrowRight className="h-4 w-4 shrink-0 text-[#A1A6BB] transition-transform group-hover:translate-x-0.5 group-hover:text-[#F8FAFC]" />
    </button>
  );
};
