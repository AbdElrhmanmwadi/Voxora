import { cn } from '../utils/cn'

export default function Spinner({ className }: { className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={cn('inline-block shrink-0 animate-spin rounded-full border-2 border-current border-t-transparent', className ?? 'h-5 w-5')}
    />
  )
}
