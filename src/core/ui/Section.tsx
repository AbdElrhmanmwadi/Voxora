import React, { useId } from 'react'
import { cn } from '../utils/cn'

type Props = {
  title: string
  hint?: string
  action?: React.ReactNode
  /** Sits directly on the page, for lists that need no box around them. */
  plain?: boolean
  className?: string
  children: React.ReactNode
}

export default function Section({ title, hint, action, plain, className, children }: Props) {
  const id = useId()
  return (
    <section aria-labelledby={id} className={cn(!plain && 'rounded-card bg-card p-5 sm:p-6', className)}>
      <div className="mb-4 flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h2 id={id} className="text-xl font-semibold">{title}</h2>
          {hint && <p className="mt-1 text-muted-foreground">{hint}</p>}
        </div>
        {action}
      </div>
      {children}
    </section>
  )
}
