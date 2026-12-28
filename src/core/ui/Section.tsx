import React, { useId } from 'react'
import { cn } from '../utils/cn'

type Props = { title: string; hint?: string; action?: React.ReactNode; className?: string; children: React.ReactNode }

export default function Section({ title, hint, action, className, children }: Props) {
  const id = useId()
  return (
    <section aria-labelledby={id} className={cn('min-w-0 rounded-md border bg-card p-5 sm:p-6', className)}>
      <div className="mb-4 flex min-h-6 items-start justify-between gap-3">
        <div className="min-w-0">
          <h2 id={id} className="font-display font-bold tracking-tight">{title}</h2>
          {hint && <p className="mt-0.5 text-muted-foreground">{hint}</p>}
        </div>
        {action}
      </div>
      {children}
    </section>
  )
}
