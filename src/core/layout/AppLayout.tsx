import React, { useEffect } from 'react'
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom'
import { readNames } from '../../features/projects/projectNames'
import { useProjectsStore } from '../../features/projects/store/useProjectsStore'
import { useAuth } from '../auth/AuthContext'
import { useProject } from '../hooks/useProject'
import { useI18n } from '../i18n'
import Badge from '../ui/Badge'
import Icon from '../ui/Icon'
import Logo from '../ui/Logo'
import { cn } from '../utils/cn'
import { SECTIONS } from './navigation'
import SettingsButton from './SettingsButton'

export default function AppLayout() {
  const { projectId } = useProject()

  // Signing in can lead straight here, before the project list has been opened.
  useEffect(() => useProjectsStore.setState({ names: readNames() }), [])

  return (
    <div className="min-h-screen">
      <Header />
      <div className="mx-auto w-full max-w-[1536px] px-4 sm:px-6 lg:px-8">
        <div className="gap-6 md:grid md:grid-cols-[220px_minmax(0,1fr)] lg:grid-cols-[240px_minmax(0,1fr)]">
          <Sidebar />
          <Outlet />
        </div>
      </div>
      {projectId && <BottomNav base={`/projects/${projectId}`} />}
    </div>
  )
}

function Header() {
  const { projectId, projectName } = useProject()
  const { user } = useAuth()
  const { t } = useI18n()
  const path = useLocation().pathname.split('/')[3]
  const section = SECTIONS.find((item) => item.path === path)
  const name = user?.username ?? user?.email ?? ''

  return (
    <header className="sticky top-0 z-30 border-b bg-background">
      <div className="mx-auto flex h-14 w-full max-w-[1536px] items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
        <div className="flex min-w-0 items-center gap-3">
          <Link to="/" aria-label="Voxora" className="rounded-md"><Logo /></Link>
          {projectId && (
            <nav aria-label={t('nav.overview')} className="flex min-w-0 items-center gap-2 text-muted-foreground">
              <span aria-hidden="true">/</span>
              <Link to={`/projects/${projectId}`} className="truncate rounded py-2 text-foreground hover:underline"><bdi>{projectName}</bdi></Link>
              {section && (
                <span aria-current="page" className="hidden shrink-0 items-center gap-2 md:flex">
                  <span aria-hidden="true">/</span>
                  <span className="font-medium text-foreground">{t(section.label)}</span>
                </span>
              )}
            </nav>
          )}
        </div>
        <div className="-me-2 flex shrink-0 items-center gap-1 sm:me-0 sm:gap-2">
          <Badge tone="primary" className="hidden sm:inline-flex">{t('common.beta')}</Badge>
          <SettingsButton withSignOut />
          <span
            role="img"
            aria-label={t('nav.signedInAs', { name })}
            title={name}
            className="hidden h-8 w-8 items-center justify-center rounded-md bg-primary/10 font-display text-xs font-bold uppercase text-primary-text sm:flex"
          >
            {Array.from(name).slice(0, 2).join('')}
          </span>
        </div>
      </div>
    </header>
  )
}

function SideLink({ to, end, children }: { to: string; end?: boolean; children: React.ReactNode }) {
  return (
    <NavLink
      to={to}
      end={end}
      className={({ isActive }) =>
        cn(
          'flex min-h-10 items-center rounded-md px-3 font-medium transition-colors',
          isActive ? 'bg-primary/10 font-semibold text-primary-text' : 'text-muted-foreground hover:bg-muted hover:text-foreground'
        )
      }
    >
      {children}
    </NavLink>
  )
}

function Sidebar() {
  const { projectId } = useProject()
  const { t } = useI18n()
  const base = `/projects/${projectId}`
  return (
    <aside className="hidden md:block">
      <nav aria-label={t('nav.sections')} className="sticky top-14 max-h-[calc(100vh-3.5rem)] space-y-0.5 overflow-y-auto py-8">
        <p className="kicker px-3 pb-2 text-[11px]">{t('nav.workspace')}</p>
        <SideLink to="/" end>{t('nav.projects')}</SideLink>
        {!projectId && <p className="px-3 py-2 text-xs text-muted-foreground">{t('nav.openHint')}</p>}
        {projectId && (
          <>
            <SideLink to={base} end>{t('nav.overview')}</SideLink>
            {SECTIONS.filter(({ path }) => path !== 'files').map(({ path, label }) => (
              <SideLink key={path} to={`${base}/${path}`}>{t(label)}</SideLink>
            ))}
            <p className="kicker px-3 pb-2 pt-6 text-[11px]">{t('nav.library')}</p>
            <SideLink to={`${base}/files`}>{t('nav.files')}</SideLink>
          </>
        )}
      </nav>
    </aside>
  )
}

function BottomNav({ base }: { base: string }) {
  const { t } = useI18n()
  return (
    <nav aria-label={t('nav.sections')} className="fixed inset-x-0 bottom-0 z-30 flex border-t bg-background pb-[env(safe-area-inset-bottom)] md:hidden">
      {SECTIONS.map(({ path, label, icon }) => (
        <NavLink
          key={path}
          to={`${base}/${path}`}
          className={({ isActive }) =>
            cn(
              'flex h-16 min-w-0 flex-1 flex-col items-center justify-center gap-0.5 text-xs font-medium',
              isActive ? 'text-primary-text' : 'text-muted-foreground'
            )
          }
        >
          {({ isActive }) => (
            <>
              <span className={cn('flex h-7 w-12 items-center justify-center rounded-md', isActive && 'bg-primary/10')}>
                <Icon name={icon} className="h-5 w-5" />
              </span>
              {t(label)}
            </>
          )}
        </NavLink>
      ))}
    </nav>
  )
}

type PageProps = {
  kicker?: string
  title: string
  description?: string
  actions?: React.ReactNode
  /** The content fills the window and scrolls inside itself, as a chat does. */
  fixed?: boolean
  children: React.ReactNode
}

export function Page({ kicker, title, description, actions, fixed, children }: PageProps) {
  const { projectId, projectName } = useProject()

  useEffect(() => {
    document.title = [title, projectId && projectName !== title && projectName, 'Voxora'].filter(Boolean).join(' · ')
  }, [title, projectId, projectName])

  if (fixed) {
    return (
      <main className="h-[calc(100dvh-7.5rem)] min-w-0 py-3 md:h-[calc(100dvh-3.5rem)] md:py-8">
        <h1 className="sr-only">{title}</h1>
        {children}
      </main>
    )
  }
  return (
    <main className="mx-auto w-full min-w-0 max-w-6xl animate-fade-in space-y-6 pb-24 pt-6 md:pb-12 md:pt-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0">
          {kicker && <p className="kicker mb-1">{kicker}</p>}
          <h1 className="break-words font-display text-3xl font-bold tracking-tight sm:text-4xl"><bdi>{title}</bdi></h1>
          {description && <p className="mt-1 max-w-2xl text-muted-foreground">{description}</p>}
        </div>
        {actions}
      </div>
      {children}
    </main>
  )
}
