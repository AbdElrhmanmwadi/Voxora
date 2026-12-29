import React from 'react'
import Icon, { type IconName } from './Icon'

type Props = { icon: IconName; title?: string; description?: string; action?: React.ReactNode }

export default function EmptyState({ icon, title, description, action }: Props) {
  return (
    <div className="mx-auto flex max-w-sm flex-col items-center px-4 py-8 text-center">
      <span className="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-primary/10 text-primary-text">
        <Icon name={icon} className="h-5 w-5" />
      </span>
      {title && <h2 className="font-display font-bold">{title}</h2>}
      {description && <p className="mt-1 text-muted-foreground">{description}</p>}
      {action && <div className="mt-4">{action}</div>}
    </div>
  )
}
