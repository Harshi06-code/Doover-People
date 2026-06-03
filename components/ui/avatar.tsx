import { clsx } from 'clsx';
import type { HTMLAttributes } from 'react';

export interface AvatarProps extends HTMLAttributes<HTMLDivElement> {
  initials?: string;
}

export function Avatar({ initials = 'DP', className, ...props }: AvatarProps) {
  return (
    <div className={clsx('flex h-10 w-10 items-center justify-center rounded-full bg-brand-100 text-sm font-semibold text-brand-800', className)} {...props}>
      {initials}
    </div>
  );
}
