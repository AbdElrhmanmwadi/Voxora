import React, { useEffect } from 'react'
import { Link } from 'react-router-dom'
import { cn } from '../utils/cn'
import Logo from '../ui/Logo'
import SettingsButton from './SettingsButton'

type Props = {
  title: string
  subtitle?: string
  /** On the green field, under the title. */
  hero?: React.ReactNode
  actions?: React.ReactNode
  narrow?: boolean
  children: React.ReactNode
}

/** Pages outside a project: a message on the green field, then a sheet with the content. */
export default function HeroLayout({ title, subtitle, hero, actions, narrow, children }: Props) {
  const width = cn('mx-auto w-full px-5 sm:px-8', narrow ? 'max-w-lg' : 'max-w-4xl')

  useEffect(() => {
    document.title = `${title} · Voxora`
  }, [title])

  return (
    <div className="flex min-h-screen flex-col">
      <header className="on-field text-field-foreground">
        <div className={cn(width, 'flex min-h-16 items-center justify-between pt-3')}>
          <Link to="/" className="rounded-lg"><Logo /></Link>
          <div className="-me-2.5 flex">{actions}<SettingsButton /></div>
        </div>
        <div className={cn(width, 'pb-8 pt-6 sm:pb-10 sm:pt-10')}>
          <h1 className="text-balance text-3xl font-bold leading-snug sm:text-4xl sm:leading-snug">{title}</h1>
          {subtitle && <p className="mt-2 text-lg text-field-muted">{subtitle}</p>}
          {hero}
        </div>
      </header>
      <main className="flex-1 rounded-t-sheet bg-background">
        <div className={cn(width, 'pb-12 pt-8')}>{children}</div>
      </main>
    </div>
  )
}
