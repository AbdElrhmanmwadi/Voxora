import React from 'react'
import { cn } from '../utils/cn'

const TONES = {
  primary: 'border-primary/20 bg-primary/10 text-primary-text',
  neutral: 'bg-muted text-foreground',
  success: 'border-success/20 bg-success-soft text-success',
  warning: 'border-warning/20 bg-warning-soft text-warning'
}

type Props = { tone?: keyof typeof TONES; className?: string; children: React.ReactNode }

export default function Badge({ tone = 'neutral', className, children }: Props) {
  return (
    <span className={cn('inline-flex shrink-0 items-center rounded-md border px-2 py-0.5 text-xs font-medium', TONES[tone], className)}>
      {children}
    </span>
  )
}
