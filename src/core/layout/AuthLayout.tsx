import React, { useEffect } from 'react'
import { Link } from 'react-router-dom'
import { useI18n } from '../i18n'
import Logo from '../ui/Logo'
import { SECTIONS } from './navigation'
import SettingsButton from './SettingsButton'

type Props = { title: string; subtitle?: string; children: React.ReactNode }

/** Pages without a session: what Voxora is on one side, the form on the other. */
export default function AuthLayout({ title, subtitle, children }: Props) {
  const { t } = useI18n()

  useEffect(() => {
    document.title = `${title} · Voxora`
  }, [title])

  return (
    <div className="flex min-h-screen">
      <aside className="hidden w-1/2 flex-col justify-between border-e bg-[#1d1816] p-12 text-[#fbfaf8] lg:flex">
        <Logo />
        <div className="max-w-md">
          <p className="text-balance font-display text-4xl font-bold leading-tight tracking-tight">{t('brand.tagline')}</p>
          <p className="mt-4 text-base text-[#fbfaf8]/70">{t('brand.description')}</p>
          <dl className="mt-10 grid grid-cols-2 gap-6">
            {SECTIONS.filter(({ path }) => path !== 'files').map(({ path, label }) => (
              <div key={path}>
                <dt className="font-display text-xs font-bold uppercase tracking-[0.2em] text-[#fbfaf8]/55">{t(label)}</dt>
                <dd className="mt-1 text-[#fbfaf8]/80">{t(`brand.${path}`)}</dd>
              </div>
            ))}
          </dl>
        </div>
        <span />
      </aside>
      <div className="flex min-w-0 flex-1 flex-col px-6 sm:px-12">
        <header className="-me-2 flex min-h-16 items-center justify-between lg:justify-end">
          <Link to="/" className="rounded-md lg:hidden"><Logo /></Link>
          <SettingsButton />
        </header>
        <main className="mx-auto flex w-full max-w-sm flex-1 animate-fade-in flex-col justify-center pb-24 pt-8">
          <h1 className="font-display text-2xl font-bold tracking-tight">{title}</h1>
          {subtitle && <p className="mt-1.5 text-muted-foreground">{subtitle}</p>}
          <div className="mt-8">{children}</div>
        </main>
      </div>
    </div>
  )
}
