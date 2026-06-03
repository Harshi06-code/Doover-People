import { clsx } from 'clsx';
import type { ButtonHTMLAttributes } from 'react';

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'default' | 'outline' | 'ghost';
  size?: 'default' | 'sm';
}

const buttonStyles = {
  base: 'inline-flex items-center justify-center rounded-xl text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-400 focus-visible:ring-offset-2 disabled:opacity-50 disabled:pointer-events-none',
  variants: {
    default: 'bg-brand-500 text-white hover:bg-brand-600',
    outline: 'border border-slate-200 bg-white text-slate-900 hover:bg-slate-50',
    ghost: 'bg-transparent text-slate-700 hover:bg-slate-100',
  },
  sizes: {
    default: 'h-11 px-6',
    sm: 'h-9 px-4 text-sm',
  },
};

export function Button({ className, variant = 'default', size = 'default', ...props }: ButtonProps) {
  const classes = clsx(buttonStyles.base, buttonStyles.variants[variant], buttonStyles.sizes[size], className);
  return <button className={classes} {...props} />;
}
