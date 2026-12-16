import React from 'react';
import { motion } from 'motion/react';
import { Search } from 'lucide-react';

export const Logo: React.FC<{ compact?: boolean }> = ({ compact = false }) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: -8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35 }}
      className="inline-flex items-center gap-2.5 select-none"
    >
      <div className="relative flex h-10 w-10 items-center justify-center rounded-xl border border-[#FFD54A]/40 bg-[#22263B] shadow-md shadow-[#FFD54A]/10">
        <Search className="h-5 w-5 text-[#FFD54A]" strokeWidth={2.5} />
        <span className="absolute -right-1 -top-1 h-2.5 w-2.5 rounded-full bg-[#8B5CF6] ring-2 ring-[#111425]" />
      </div>
      <div className="leading-none">
        <span
          className={`font-display block font-extrabold tracking-wider text-[#F8FAFC] ${
            compact ? 'text-lg' : 'text-2xl sm:text-3xl'
          }`}
        >
          CLUE <span className="text-[#FFD54A]">HEIST</span>
        </span>
        {!compact && (
          <span className="mt-1 block text-xs font-medium tracking-wide text-[#A1A6BB]">
            Know More. Risk More. Win More.
          </span>
        )}
      </div>
    </motion.div>
  );
};
