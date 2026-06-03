import { clsx } from 'clsx';
import type { HTMLAttributes } from 'react';

export interface CardProps extends HTMLAttributes<HTMLDivElement> {}

export function Card({ className, ...props }: CardProps) {
  return <div className={clsx('rounded-[1rem] border border-slate-200 bg-white p-6 shadow-soft', className)} {...props} />;
}
