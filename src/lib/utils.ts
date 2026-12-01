import { clsx, type ClassValue } from 'clsx'
import { extendTailwindMerge } from 'tailwind-merge'

// The project's own font sizes (text-body, text-body-sm, text-h1) must be
// treated as sizes, not colours, or merging drops text-white from buttons.
// The same goes for the reader's sizes and its two corner radii.
const twMerge = extendTailwindMerge({
  extend: {
    classGroups: {
      'font-size': [{ text: ['body', 'body-sm', 'h1', 'reader', 'step', 'step-lg'] }],
      rounded: [{ rounded: ['control', 'card'] }],
    },
  },
})

export function cn(...inputs: ClassValue[]): string {
  return twMerge(clsx(inputs))
}
