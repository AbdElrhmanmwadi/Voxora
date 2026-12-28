import React from 'react'
import Icon, { type IconName } from './Icon'

type Props = { icon: IconName; title: string; description?: string; action?: React.ReactNode }

export default function EmptyState({ icon, title, description, action }: Props) {
  return (
    <div className="mx-auto flex max-w-md flex-col items-center px-4 py-10 text-center">
      <span className="flex h-20 w-20 items-center justify-center rounded-full bg-lime text-lime-foreground">
        <Icon name={icon} className="h-9 w-9" />
      </span>
      <h2 className="mt-5 text-xl font-semibold">{title}</h2>
      {description && <p className="mt-2 text-muted-foreground">{description}</p>}
      {action && <div className="mt-5">{action}</div>}
    </div>
  )
}
