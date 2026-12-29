import React, { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { errorMessage } from '../../../core/api/errors'
import { useProject } from '../../../core/hooks/useProject'
import { useI18n } from '../../../core/i18n'
import { Page } from '../../../core/layout/AppLayout'
import Banner from '../../../core/ui/Banner'
import Button, { buttonClass } from '../../../core/ui/Button'
import Disclosure from '../../../core/ui/Disclosure'
import FormField from '../../../core/ui/FormField'
import IconButton from '../../../core/ui/IconButton'
import Input from '../../../core/ui/Input'
import Section from '../../../core/ui/Section'
import Select from '../../../core/ui/Select'
import Spinner from '../../../core/ui/Spinner'
import { displayName } from '../../files/api/filesApi'
import { useFilesStore } from '../../files/store/useFilesStore'
import { downloadTranslation, type TranslationJob } from '../api/translationApi'
import { isActive, useTranslationStore } from '../store/useTranslationStore'

const LANGUAGES = ['en', 'ar']
const POLL_MS = 2000

export default function TranslatePage() {
  const { projectId } = useProject()
  const { t } = useI18n()
  const { files, loading, error: filesError, load } = useFilesStore()
  const { job, busy, error, open, start, find, refresh } = useTranslationStore()
  const [fileId, setFileId] = useState('')
  const [source, setSource] = useState('en')
  const [target, setTarget] = useState('ar')
  const [number, setNumber] = useState('')
  const active = isActive(job)
  const chosen = files.some((file) => file.file_id === fileId) ? fileId : ''

  useEffect(() => {
    void load(projectId)
    void open(projectId)
  }, [load, open, projectId])

  useEffect(() => {
    if (!active) return
    const timer = setInterval(() => void refresh(), POLL_MS)
    return () => clearInterval(timer)
  }, [active, job?.id, refresh])

  const languageField = (label: string, value: string, onChange: (value: string) => void) => (
    <FormField label={label}>
      {(field) => (
        <Select {...field} value={value} onChange={(e) => onChange(e.target.value)}>
          {LANGUAGES.map((code) => <option key={code} value={code}>{t(`languages.${code}`)}</option>)}
        </Select>
      )}
    </FormField>
  )

  return (
    <Page kicker={t('nav.workspace')} title={t('nav.translate')} description={t('translate.hint')}>
      {error && <Banner>{t(error)}</Banner>}
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
        <Section title={t('translate.title')} className="self-start">
          {filesError && <Banner className="mb-4" action={<Button variant="ghost" onClick={() => load(projectId)}>{t('common.retry')}</Button>}>{t(filesError)}</Banner>}
          {!loading && !filesError && !files.length ? (
            <div className="space-y-4">
              <p className="text-muted-foreground">{t('files.empty')}</p>
              <Link to={`/projects/${projectId}/files`} className={buttonClass()}>{t('files.add')}</Link>
            </div>
          ) : (
            <form
              className="space-y-4"
              onSubmit={(event: React.FormEvent) => {
                event.preventDefault()
                void start(projectId, chosen, source, target)
              }}
            >
              <FormField label={t('translate.file')}>
                {(field) => (
                  <Select {...field} value={chosen} onChange={(e) => setFileId(e.target.value)}>
                    <option value="">{t(loading ? 'common.loading' : 'translate.chooseFile')}</option>
                    {files.map((file) => <option key={file.file_id} value={file.file_id}>{displayName(file.file_id)}</option>)}
                  </Select>
                )}
              </FormField>
              <div className="grid gap-4 sm:grid-cols-2">
                {languageField(t('translate.from'), source, setSource)}
                {languageField(t('translate.to'), target, setTarget)}
              </div>
              {source === target && <Banner tone="warning">{t('translate.sameLanguage')}</Banner>}
              <Button type="submit" loading={busy} disabled={active || !chosen || source === target}>
                {t('translate.start')}
              </Button>
            </form>
          )}
        </Section>

        <div className="min-w-0 space-y-6">
          {job ? (
            <JobCard key={job.id} job={job} />
          ) : (
            <Section title={t('translate.status')}><p className="text-muted-foreground">{t('translate.none')}</p></Section>
          )}

          <Disclosure icon="search" title={t('translate.find')}>
            <form
              className="flex flex-wrap items-end gap-3"
              onSubmit={(event: React.FormEvent) => {
                event.preventDefault()
                void find(projectId, number.trim())
              }}
            >
              <FormField label={t('translate.numberLabel')} className="flex-1 basis-48">
                {(field) => <Input {...field} inputMode="numeric" value={number} onChange={(e) => setNumber(e.target.value)} />}
              </FormField>
              <Button type="submit" variant="outline" disabled={busy || !/^[1-9]\d{0,9}$/.test(number.trim())}>{t('translate.show')}</Button>
            </form>
          </Disclosure>
        </div>
      </div>
    </Page>
  )
}

function JobCard({ job }: { job: TranslationJob }) {
  const { t } = useI18n()
  const dismiss = useTranslationStore((state) => state.dismiss)
  const [downloading, setDownloading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function download() {
    setDownloading(true)
    setError(null)
    try {
      await downloadTranslation(job.id)
    } catch (cause) {
      setError(errorMessage(cause))
    } finally {
      setDownloading(false)
    }
  }

  return (
    <Section
      title={t('translate.status')}
      hint={t('translate.number', { number: job.id })}
      action={!isActive(job) && <IconButton icon="close" label={t('translate.hide')} onClick={dismiss} />}
    >
      <div role="status">
        {isActive(job) && (
          <p className="flex items-center gap-3"><Spinner />{t(`translate.${job.status}`)}. {t('translate.keepWorking')}</p>
        )}
        {job.status === 'completed' && <Banner tone="success">{t('translate.completed')}</Banner>}
        {job.status === 'failed' && <Banner>{t(job.error ?? 'errors.translation')}</Banner>}
      </div>
      {job.status === 'completed' && (
        <Button icon="download" loading={downloading} onClick={download} className="mt-4">{t('translate.download')}</Button>
      )}
      {error && <Banner className="mt-3">{t(error)}</Banner>}
    </Section>
  )
}
