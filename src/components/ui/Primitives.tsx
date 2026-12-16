import React from 'react';
import { X } from 'lucide-react';
import { cn } from '../../lib/cn';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger';
  size?: 'sm' | 'md' | 'lg';
}

export const Button: React.FC<ButtonProps> = ({
  variant = 'primary',
  size = 'md',
  className,
  children,
  ...props
}) => {
  const base =
    'inline-flex items-center justify-center gap-2 font-semibold rounded-xl transition-transform active:scale-[0.98] disabled:opacity-45 disabled:pointer-events-none cursor-pointer select-none';

  const variants: Record<NonNullable<ButtonProps['variant']>, string> = {
    primary: 'bg-[#FFD54A] text-[#111425] hover:bg-[#ffe073] shadow-lg shadow-[#FFD54A]/15',
    secondary: 'bg-[#8B5CF6] text-white hover:bg-[#9b72fa] shadow-lg shadow-[#8B5CF6]/20',
    outline: 'bg-[#22263B] text-[#F8FAFC] border border-[#34394F] hover:border-[#FFD54A]/60',
    ghost: 'bg-transparent text-[#A1A6BB] hover:text-[#F8FAFC] hover:bg-[#22263B]',
    danger: 'bg-[#F87171]/15 text-[#F87171] border border-[#F87171]/40 hover:bg-[#F87171]/25',
  };

  const sizes: Record<NonNullable<ButtonProps['size']>, string> = {
    sm: 'min-h-9 px-3 py-1.5 text-sm',
    md: 'min-h-11 px-4 py-2.5 text-sm',
    lg: 'min-h-12 px-5 py-3 text-base',
  };

  return (
    <button className={cn(base, variants[variant], sizes[size], className)} {...props}>
      {children}
    </button>
  );
};

export const Card: React.FC<
  React.HTMLAttributes<HTMLDivElement> & { elevated?: boolean }
> = ({ className, elevated = false, children, ...props }) => (
  <div
    className={cn(
      'rounded-2xl border border-[#34394F]',
      elevated ? 'bg-[#22263B]' : 'bg-[#191D30]',
      className,
    )}
    {...props}
  >
    {children}
  </div>
);

export const Badge: React.FC<{
  children: React.ReactNode;
  className?: string;
  variant?: 'default' | 'gold' | 'violet' | 'success' | 'error';
}> = ({ children, className, variant = 'default' }) => {
  const styles = {
    default: 'bg-[#22263B] text-[#A1A6BB] border-[#34394F]',
    gold: 'bg-[#FFD54A]/15 text-[#FFD54A] border-[#FFD54A]/40',
    violet: 'bg-[#8B5CF6]/15 text-[#C4B5FD] border-[#8B5CF6]/40',
    success: 'bg-[#22C55E]/15 text-[#22C55E] border-[#22C55E]/40',
    error: 'bg-[#F87171]/15 text-[#F87171] border-[#F87171]/40',
  };
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-semibold',
        styles[variant],
        className,
      )}
    >
      {children}
    </span>
  );
};

export const ProgressBar: React.FC<{
  value: number;
  max: number;
  className?: string;
  barClassName?: string;
}> = ({ value, max, className, barClassName }) => {
  const pct = max > 0 ? Math.min(100, Math.max(0, (value / max) * 100)) : 0;
  return (
    <div
      className={cn('h-2 w-full overflow-hidden rounded-full bg-[#22263B]', className)}
      role="progressbar"
      aria-valuenow={value}
      aria-valuemin={0}
      aria-valuemax={max}
    >
      <div
        className={cn(
          'h-full rounded-full bg-[#FFD54A] transition-all duration-300',
          barClassName,
        )}
        style={{ width: `${pct}%` }}
      />
    </div>
  );
};

export const Dialog: React.FC<{
  open: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
}> = ({ open, onClose, title, children }) => {
  if (!open) return null;
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label={title}
    >
      <div className="w-full max-w-md rounded-2xl border border-[#34394F] bg-[#191D30] p-5 shadow-2xl">
        <div className="mb-3 flex items-center justify-between gap-3">
          <h2 className="font-display text-lg font-bold text-[#F8FAFC]">{title}</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close dialog"
            className="rounded-lg p-1.5 text-[#A1A6BB] hover:bg-[#22263B] hover:text-[#F8FAFC]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
};
