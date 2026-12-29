import React from 'react'
import Icon, { type IconName } from './Icon'

type Props = { icon: IconName; title: string; hint?: string; children: React.ReactNode }

export default function Disclosure({ icon, title, hint, children }: Props) {
  return (
    <details className="group rounded-md border bg-card">
      <summary className="flex min-h-14 cursor-pointer list-none items-center gap-3 rounded-md px-5 py-3 [&::-webkit-details-marker]:hidden">
        <Icon name={icon} className="text-muted-foreground" />
        <span className="min-w-0 flex-1">
          <span className="block font-display font-bold">{title}</span>
          {hint && <span className="block text-xs text-muted-foreground">{hint}</span>}
        </span>
        <Icon name="chevronDown" className="transition group-open:rotate-180" />
      </summary>
      <div className="px-5 pb-5 pt-1">{children}</div>
    </details>
  )
}
