import React from 'react'
import { cn } from '../utils/cn'

export default function Input({ className, ...props }: React.InputHTMLAttributes<HTMLInputElement>) {
  return <input {...props} className={cn('control', className)} />
}
