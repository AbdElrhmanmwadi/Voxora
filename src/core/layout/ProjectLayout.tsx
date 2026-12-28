import React, { useEffect } from 'react'
import { Link, NavLink, Outlet } from 'react-router-dom'
import { readNames } from '../../features/projects/projectNames'
import { useProjectsStore } from '../../features/projects/store/useProjectsStore'
import { useAuth } from '../auth/AuthContext'
import { useProject } from '../hooks/useProject'
import { useI18n } from '../i18n'
import { cn } from '../utils/cn'
import Icon from '../ui/Icon'
import Logo from '../ui/Logo'
import { SECTIONS } from './navigation'
import SettingsButton from './SettingsButton'

function BackToProjects({ className }: { className?: string }) {
  const { t } = useI18n()
  return (
    <Link to="/" aria-label={t('nav.projects')} className={cn('items-center gap-1 rounded-full text-field-muted hover:text-white', className)}>
      <Icon name="chevronStart" />
      <span className="hidden md:inline">{t('nav.projects')}</span>
    </Link>
  )
}

/** Inside a project: sections beside the page on wide screens, below it on phones. */
export default function ProjectLayout() {
  const { projectId } = useProject()
  const { user } = useAuth()
  const { t } = useI18n()
  const base = `/projects/${projectId}`

  // Signing in can lead straight here, before the project list has been opened.
  useEffect(() => useProjectsStore.setState({ names: readNames() }), [])

  return (
    <div className="md:grid md:grid-cols-[15rem_minmax(0,1fr)]">
      <aside className="on-field sticky top-0 hidden h-screen flex-col gap-8 p-5 text-field-foreground md:flex">
        <Link to="/" className="self-start rounded-lg px-2 pt-1"><Logo /></Link>
        <nav aria-label={t('nav.sections')} className="flex flex-1 flex-col gap-1 overflow-y-auto">
          <BackToProjects className="mb-3 inline-flex min-h-11 px-3" />
          {SECTIONS.map(({ path, label, icon }) => (
            <NavLink
              key={path}
              to={`${base}/${path}`}
              className={({ isActive }) =>
                cn(
                  'flex min-h-12 items-center gap-3 rounded-full px-5 font-medium transition',
                  isActive ? 'bg-lime text-lime-foreground' : 'text-field-foreground hover:bg-white/10'
                )
              }
            >
              <Icon name={icon} />
              {t(label)}
            </NavLink>
          ))}
        </nav>
        <div className="flex items-center gap-2">
          <span dir="ltr" className="min-w-0 flex-1 truncate px-2 text-start text-sm text-field-muted rtl:text-end">{user?.username ?? user?.email}</span>
          <SettingsButton />
        </div>
      </aside>

      <Outlet />

      <nav
        aria-label={t('nav.sections')}
        className="fixed inset-x-0 bottom-0 z-30 flex border-t bg-background pb-[env(safe-area-inset-bottom)] md:hidden"
      >
        {SECTIONS.map(({ path, label, icon }) => (
          <NavLink key={path} to={`${base}/${path}`} className="flex h-[4.5rem] min-w-0 flex-1 flex-col items-center justify-center gap-1 text-xs font-medium">
            {({ isActive }) => (
              <>
                <span className={cn('flex h-8 w-14 items-center justify-center rounded-full', isActive ? 'bg-lime text-lime-foreground' : 'text-muted-foreground')}>
                  <Icon name={icon} className="h-6 w-6" />
                </span>
                <span className={isActive ? 'text-foreground' : 'text-muted-foreground'}>{t(label)}</span>
              </>
            )}
          </NavLink>
        ))}
      </nav>
    </div>
  )
}

type PageProps = {
  title: string
  actions?: React.ReactNode
  /** The page fills the window and scrolls inside itself, as a chat does. */
  fixed?: boolean
  children: React.ReactNode
}

/** One section: its title on the green field, its content on the sheet. */
export function ProjectPage({ title, actions, fixed, children }: PageProps) {
  const { projectName } = useProject()

  useEffect(() => {
    document.title = `${title} · ${projectName} · Voxora`
  }, [title, projectName])

  return (
    <div className={cn('flex min-w-0 flex-col', fixed ? 'h-[calc(100dvh-4.5rem)] md:h-screen' : 'min-h-screen')}>
      <header className="on-field flex shrink-0 items-center gap-2 px-5 py-4 text-field-foreground sm:px-8 md:py-5">
        <BackToProjects className="-ms-2 inline-flex h-11 w-9 justify-center md:hidden" />
        <div className="min-w-0 flex-1">
          <h1 className="text-2xl font-bold">{title}</h1>
          <p className="truncate text-field-muted"><bdi>{projectName}</bdi></p>
        </div>
        {actions}
        <span className="md:hidden"><SettingsButton /></span>
      </header>
      <main className={cn('min-h-0 flex-1 rounded-t-sheet bg-background md:rounded-se-none', fixed && 'overflow-hidden')}>
        {fixed ? children : <div className="mx-auto max-w-3xl space-y-6 px-4 pb-28 pt-6 sm:px-8 md:pb-12 md:pt-8">{children}</div>}
      </main>
    </div>
  )
}
