import React from 'react'
import { cn } from '../utils/cn'
import Icon, { type IconName } from './Icon'
import Spinner from './Spinner'

type Props = React.ButtonHTMLAttributes<HTMLButtonElement> & {
  /** `accent` is the lime button for the green field. */
  variant?: 'primary' | 'accent' | 'outline' | 'ghost' | 'danger'
  icon?: IconName
  /** Keeps the label and blocks clicks while work is under way. */
  loading?: boolean
}

const VARIANTS = {
  primary: 'bg-primary text-primary-foreground hover:opacity-90',
  accent: 'bg-lime text-lime-foreground hover:brightness-95',
  outline: 'border border-outline text-primary hover:bg-muted',
  ghost: 'text-primary hover:bg-muted',
  danger: 'bg-danger text-background hover:opacity-90'
}

export function buttonClass(variant: keyof typeof VARIANTS = 'primary', className?: string) {
  return cn(
    'inline-flex min-h-12 items-center justify-center gap-2 rounded-full px-6 py-2.5 font-semibold transition disabled:cursor-not-allowed disabled:opacity-50',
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
