import React from 'react'
import { cn } from '../utils/cn'
import Icon from './Icon'

type Props = { tone?: 'danger' | 'success' | 'warning'; action?: React.ReactNode; className?: string; children: React.ReactNode }

const TONES = {
  danger: 'border-danger/25 bg-danger-soft text-danger',
  success: 'border-success/20 bg-success-soft text-success',
  warning: 'border-warning/20 bg-warning-soft text-warning'
}

export default function Banner({ tone = 'danger', action, className, children }: Props) {
  return (
    <div
      role={tone === 'danger' ? 'alert' : 'status'}
      className={cn('flex flex-wrap items-center gap-x-3 gap-y-2 rounded-md border px-3 py-2.5', TONES[tone], className)}
    >
      <Icon name={tone === 'success' ? 'check' : 'alert'} />
      <span className="min-w-0 flex-1 basis-48 break-words">{children}</span>
      {action}
    </div>
  )
}
