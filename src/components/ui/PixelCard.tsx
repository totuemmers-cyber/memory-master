import type { ReactNode } from 'react';
import { cn } from '../../utils/cn';

interface PixelCardProps {
  children: ReactNode;
  className?: string;
  variant?: 'default' | 'highlight' | 'locked';
  onClick?: () => void;
  /** Name of the card's action for screen readers; needed with onClick */
  label?: string;
  /** For cards that can be selected */
  selected?: boolean;
}

export function PixelCard({ children, className, variant = 'default', onClick, label, selected }: PixelCardProps) {
  return (
    <div
      className={cn(
        'p-4 transition-all',
        {
          'bg-pixel-surface pixel-border-muted': variant === 'default',
          'bg-pixel-surface pixel-border': variant === 'highlight',
          'bg-pixel-surface/50 pixel-border-muted opacity-60': variant === 'locked',
        },
        onClick && 'relative hover:brightness-110',
        className
      )}
    >
      {/* Covers the whole card, so it works by mouse, touch and keyboard.
          Other buttons inside the card need "relative z-10" to stay on top. */}
      {onClick && (
        <button
          type="button"
          onClick={onClick}
          aria-label={label}
          aria-pressed={selected}
          className="absolute inset-0 w-full cursor-pointer"
        />
      )}
      {children}
    </div>
  );
}
