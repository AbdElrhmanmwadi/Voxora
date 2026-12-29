import React from 'react'
import { cn } from '../utils/cn'
import Icon, { type IconName } from './Icon'
import Spinner from './Spinner'

type Props = React.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: 'primary' | 'outline' | 'ghost' | 'danger'
  icon?: IconName
  /** Keeps the label and blocks clicks while work is under way. */
  loading?: boolean
}

const VARIANTS = {
  primary: 'bg-primary text-primary-foreground shadow-sm hover:bg-primary/90',
  outline: 'border border-input bg-background hover:bg-muted',
  ghost: 'hover:bg-muted',
  danger: 'bg-danger text-background hover:opacity-90'
}

export function buttonClass(variant: keyof typeof VARIANTS = 'primary', className?: string) {
  return cn(
    'inline-flex min-h-11 items-center justify-center gap-2 rounded-md px-4 py-2 text-sm font-semibold transition sm:min-h-10 disabled:cursor-not-allowed disabled:opacity-50',
    VARIANTS[variant],
    className
  )
}

export default function Button({ variant, icon, loading, disabled, className, children, type = 'button', ...props }: Props) {
  return (
    <button {...props} type={type} disabled={disabled || loading} className={buttonClass(variant, className)}>
      {loading ? <Spinner /> : icon && <Icon name={icon} />}
      {children}
    </button>
  )
}
