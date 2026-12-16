import React from 'react';
import { motion } from 'motion/react';
import { Lock, Eye } from 'lucide-react';
import { CLUE_POINTS } from '../features/game/engine';

interface ClueCardProps {
  clueNumber: 1 | 2 | 3 | 4;
  text: string;
  revealed: boolean;
  isCurrentTopTier?: boolean;
}

export const ClueCard: React.FC<ClueCardProps> = ({
  clueNumber,
  text,
  revealed,
  isCurrentTopTier = false,
}) => {
  const tierPoints = CLUE_POINTS[clueNumber];

  if (!revealed) {
    return (
      <div className="flex items-center justify-between rounded-xl border border-dashed border-[#34394F] bg-[#191D30]/70 px-4 py-3 text-[#A1A6BB]">
        <div className="flex items-center gap-3">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#22263B] text-[#A1A6BB]">
            <Lock className="h-4 w-4" />
          </div>
          <div>
            <p className="text-sm font-semibold text-[#F8FAFC]/70">Clue {clueNumber} Locked</p>
            <p className="text-xs text-[#A1A6BB]">
              Unlocking drops round reward to {tierPoints} pts (-25)
            </p>
          </div>
        </div>
        <span className="font-mono-score rounded-lg bg-[#22263B] px-2.5 py-1 text-xs font-bold text-[#A1A6BB]">
          {tierPoints} PTS
        </span>
      </div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 10, scale: 0.98 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.25 }}
      className={`rounded-xl border px-4 py-3.5 ${
        isCurrentTopTier
          ? 'border-[#FFD54A]/60 bg-[#22263B] shadow-md shadow-[#FFD54A]/10'
          : 'border-[#34394F] bg-[#22263B]'
      }`}
    >
      <div className="mb-1.5 flex items-center justify-between gap-2">
        <span className="inline-flex items-center gap-1.5 text-xs font-bold tracking-wider text-[#FFD54A] uppercase">
          <Eye className="h-3.5 w-3.5" />
          Clue {clueNumber}
        </span>
        <span className="font-mono-score text-xs font-semibold text-[#A1A6BB]">
          Tier: {tierPoints} pts
        </span>
      </div>
      <p className="text-sm leading-relaxed font-medium text-[#F8FAFC] sm:text-base">{text}</p>
    </motion.div>
  );
};
