import { clsx, type ClassValue } from 'clsx';
import { extendTailwindMerge } from 'tailwind-merge';

// Without this, tailwind-merge takes text-pixel-xs etc. for colors and drops the real text color
const twMerge = extendTailwindMerge({
  extend: {
    classGroups: {
      'font-size': [{ text: ['pixel-xs', 'pixel-sm', 'pixel-base', 'pixel-lg', 'pixel-xl', 'pixel-2xl'] }],
    },
  },
});

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}
