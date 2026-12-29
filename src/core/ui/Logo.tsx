export default function Logo() {
  return (
    <span className="flex items-center gap-2.5">
      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-primary text-primary-foreground">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="h-[18px] w-[18px]">
          <path d="M3 12h4l3-8 4 16 3-8h4" />
        </svg>
      </span>
      <span className="font-display text-base font-bold tracking-tight">Voxora</span>
    </span>
  )
}
