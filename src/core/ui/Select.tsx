import React from 'react'
import Icon from './Icon'

export default function Select({ children, ...props }: React.SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <div className="relative">
      <select {...props} className="control appearance-none pe-10">{children}</select>
      <Icon name="chevronDown" className="pointer-events-none absolute end-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
    </div>
  )
}
