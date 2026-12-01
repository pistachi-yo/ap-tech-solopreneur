import * as React from 'react'
import { Slot } from '@radix-ui/react-slot'
import { cva, type VariantProps } from 'class-variance-authority'

import { cn } from '@/lib/utils'

// Three button styles; the fourth, the text link, is the `link` utility in
// index.css. One solid (primary) button per screen.
//  - default (primary): chestnut fill, white text.
//  - secondary: 2px chestnut outline, ink text, no fill.
//  - ghost: no border or fill, chestnut text. Without an icon it is the main
//    navigation item; the page you are on carries aria-current="page" and is
//    underlined.
// Hover and pressed are tints, never a change of size. Focus is a 3px ink
// outline. Disabled drops to 45% opacity.
const buttonVariants = cva(
  'inline-flex items-center justify-center gap-2 whitespace-nowrap transition-colors outline-none focus-visible:outline-3 focus-visible:outline-chestnut-900 disabled:pointer-events-none disabled:opacity-45 [&_svg]:pointer-events-none [&_svg]:shrink-0',
  {
    variants: {
      variant: {
        default:
          'rounded-xl bg-chestnut-primary font-semibold tracking-[0.01em] text-white hover:bg-chestnut-900 active:bg-chestnut-pressed focus-visible:outline-offset-2',
        secondary:
          'rounded-xl border-2 border-chestnut-primary bg-transparent font-semibold tracking-[0.01em] text-chestnut-900 hover:bg-chestnut-tertiary active:bg-tint-pressed focus-visible:outline-offset-2',
        ghost:
          'rounded-control font-medium text-chestnut-primary hover:bg-chestnut-tertiary active:bg-tint-pressed focus-visible:outline-offset-1 aria-[current=page]:font-semibold aria-[current=page]:text-chestnut-900 aria-[current=page]:underline aria-[current=page]:decoration-2 aria-[current=page]:underline-offset-[6px]',
      },
      size: {
        // 44px: the minimum touch target.
        default: 'min-h-11 px-5 text-body',
        // 52px: the one action on the reader and overview screens.
        lg: 'h-[52px] px-6 text-[17px]',
        icon: 'size-11',
      },
    },
    compoundVariants: [
      // Ghost is lighter than the filled buttons: tighter padding, 16px text.
      { variant: 'ghost', size: 'default', className: 'px-3' },
    ],
    defaultVariants: {
      variant: 'default',
      size: 'default',
    },
  },
)

interface ButtonProps
  extends React.ComponentProps<'button'>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean
}

function Button({
  className,
  variant,
  size,
  asChild = false,
  ...props
}: ButtonProps) {
  const Comp = asChild ? Slot : 'button'
  return (
    <Comp
      className={cn(buttonVariants({ variant, size }), className)}
      {...props}
    />
  )
}

// eslint-disable-next-line react-refresh/only-export-components
export { Button, buttonVariants }
