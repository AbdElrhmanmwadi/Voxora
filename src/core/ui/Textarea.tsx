import React from 'react'
import { cn } from '../utils/cn'

export default function Textarea({ className, ...props }: React.TextareaHTMLAttributes<HTMLTextAreaElement>) {
  // The text decides its own direction, whatever language the page is in.
  return <textarea dir={props.value ? 'auto' : undefined} {...props} className={cn('control min-h-28 resize-y', className)} />
}
