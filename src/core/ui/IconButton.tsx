import React from 'react'
import { cn } from '../utils/cn'
import Icon, { type IconName } from './Icon'

type Props = Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, 'aria-label' | 'children'> & { icon: IconName; label: string }

export default function IconButton({ icon, label, className, ...props }: Props) {
  return (
    <button
      type="button"
      {...props}
      aria-label={label}
      title={label}
      className={cn(
        'inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-md sm:h-10 sm:w-10 transition disabled:opacity-50 [&:hover]:bg-[color-mix(in_srgb,currentColor_12%,transparent)]',
        className
      )}
    >
      <Icon name={icon} />
    </button>
  )
}
