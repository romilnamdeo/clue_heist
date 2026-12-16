import React from 'react';
import { motion, AnimatePresence } from 'motion/react';

export const ScoreCounter: React.FC<{
  label: string;
  value: number;
  highlight?: boolean;
  suffix?: string;
}> = ({ label, value, highlight = false, suffix = '' }) => {
  return (
    <div className="flex flex-col">
      <span className="text-[11px] font-semibold tracking-wider text-[#A1A6BB] uppercase">
        {label}
      </span>
      <AnimatePresence mode="popLayout">
        <motion.span
          key={value}
          initial={{ y: -6, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: 6, opacity: 0 }}
          transition={{ duration: 0.18 }}
          className={`font-mono-score text-xl font-extrabold sm:text-2xl ${
            highlight ? 'text-[#FFD54A]' : 'text-[#F8FAFC]'
          }`}
        >
          {value}
          {suffix}
        </motion.span>
      </AnimatePresence>
    </div>
  );
};
