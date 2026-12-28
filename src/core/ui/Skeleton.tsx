import { cn } from '../utils/cn'

export default function Skeleton({ className }: { className?: string }) {
  return <div aria-hidden="true" className={cn('animate-pulse rounded-control bg-muted', className)} />
}
