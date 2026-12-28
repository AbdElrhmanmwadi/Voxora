import { useEffect } from 'react'
import { Link } from 'react-router-dom'
import { useProject } from '../../../core/hooks/useProject'
import { useI18n } from '../../../core/i18n'
import { Page } from '../../../core/layout/AppLayout'
import { SECTIONS } from '../../../core/layout/navigation'
import Badge from '../../../core/ui/Badge'
import Banner from '../../../core/ui/Banner'
import Button, { buttonClass } from '../../../core/ui/Button'
import Icon from '../../../core/ui/Icon'
import Section from '../../../core/ui/Section'
import Skeleton from '../../../core/ui/Skeleton'
import FileList from '../../files/components/FileList'
import { useFilesStore } from '../../files/store/useFilesStore'

export default function OverviewPage() {
  const { projectId, projectName } = useProject()
  const { files, loading, error, load } = useFilesStore()
  const { t } = useI18n()
  const known = !loading && !error
  const ready = files.some((file) => file.processed)

  useEffect(() => {
    void load(projectId)
  }, [load, projectId])

  return (
    <Page
      kicker={t('overview.kicker')}
      title={projectName}
      description={t('overview.description')}
      actions={<Badge className="self-start">{t('projects.number', { id: projectId })}</Badge>}
    >
      {error && <Banner action={<Button variant="ghost" onClick={() => load(projectId)}>{t('common.retry')}</Button>}>{t(error)}</Banner>}
      {known && !files.length && (
        <div className="flex flex-col gap-4 rounded-md border border-dashed border-input bg-card p-6 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="font-display font-bold">{t('chat.noFiles')}</h2>
            <p className="text-muted-foreground">{t('chat.noFilesHint')}</p>
          </div>
          <Link to="files" className={buttonClass('primary', 'shrink-0')}><Icon name="plus" />{t('files.add')}</Link>
        </div>
      )}

      <ul className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {SECTIONS.map(({ path, label, hint, icon }) => {
          const waiting = known && !ready && path !== 'files'
          return (
            <li key={path}>
              <Link to={path} className="group flex h-full items-start gap-3 rounded-md border bg-card p-5 transition hover:border-foreground/20 hover:shadow-sm">
                <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-md ${waiting ? 'bg-muted text-muted-foreground' : 'bg-primary/10 text-primary-text'}`}>
                  <Icon name={icon} />
                </span>
                <span className="min-w-0">
                  <span className="block font-display font-bold">{t(label)}</span>
                  <span className="mt-0.5 block text-xs leading-5 text-muted-foreground">{t(waiting ? 'overview.addFirst' : hint)}</span>
                </span>
              </Link>
            </li>
          )
        })}
      </ul>

      {(loading || files.length > 0) && (
        <Section title={t('files.list')} action={known && <Badge>{t('files.count', { count: files.length })}</Badge>}>
          {loading && !files.length ? <Skeleton className="h-14" /> : <FileList files={files} />}
          <Link to="files" className={buttonClass('outline', 'mt-4')}>{t('overview.manage')}</Link>
        </Section>
      )}
    </Page>
  )
}
