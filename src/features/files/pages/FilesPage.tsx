import React, { useEffect, useRef, useState } from 'react'
import { useProject } from '../../../core/hooks/useProject'
import { useI18n } from '../../../core/i18n'
import { Page } from '../../../core/layout/AppLayout'
import Banner from '../../../core/ui/Banner'
import Button from '../../../core/ui/Button'
import EmptyState from '../../../core/ui/EmptyState'
import Disclosure from '../../../core/ui/Disclosure'
import FormField from '../../../core/ui/FormField'
import IconButton from '../../../core/ui/IconButton'
import Input from '../../../core/ui/Input'
import Section from '../../../core/ui/Section'
import Select from '../../../core/ui/Select'
import Skeleton from '../../../core/ui/Skeleton'
import { ACCEPTED_FILE_TYPES, displayName, type ProjectFile } from '../api/filesApi'
import FileList from '../components/FileList'
import { DEFAULT_CHUNK_SIZE, DEFAULT_OVERLAP, isRunning, useFilesStore, type FileJob, type Stage } from '../store/useFilesStore'

const STAGES: Stage[] = ['uploading', 'processing', 'indexing']
export default function FilesPage() {
  const { projectId } = useProject()
  const { files, loading, error, job, log, load, upload, prepare } = useFilesStore()
  const { t, language } = useI18n()
  const input = useRef<HTMLInputElement>(null)
  const [dragging, setDragging] = useState(false)
  const busy = isRunning(job)
  const ownJob = job?.projectId === projectId ? job : null
  const ownLog = log.filter((entry) => entry.projectId === projectId)

  useEffect(() => {
    void load(projectId)
  }, [load, projectId])

  const add = (file?: File) => file && !busy && void upload(projectId, file)

  return (
    <Page kicker={t('nav.library')} title={t('nav.files')} description={t('files.addHint')}>
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_18rem]">
        <div className="min-w-0 space-y-6">
          <Section title={t('files.add')}>
            {ownJob && <JobCard job={ownJob} />}
            {ownJob?.error && <Banner className="mt-3">{t(ownJob.error)}</Banner>}
            {ownJob?.stage === 'done' && <Banner tone="success" className="mt-3">{t('files.ready')}</Banner>}
            {busy && !ownJob && <Banner tone="warning">{t('files.busyElsewhere')}</Banner>}
            {!busy && (
              <div
                onDragOver={(event) => {
                  event.preventDefault()
                  setDragging(true)
                }}
                onDragLeave={() => setDragging(false)}
                onDrop={(event) => {
                  event.preventDefault()
                  setDragging(false)
                  add(event.dataTransfer.files[0])
                }}
                className={`rounded-md border border-dashed p-6 text-center ${ownJob ? 'mt-4' : ''} ${dragging ? 'border-primary bg-primary/5' : 'border-input'}`}
              >
                <Button icon="upload" onClick={() => input.current?.click()}>{t(ownJob ? 'files.addAnother' : 'files.choose')}</Button>
                <p className="mt-3 text-muted-foreground">{t('files.types')}</p>
                <input
                  ref={input}
                  type="file"
                  className="hidden"
                  accept={ACCEPTED_FILE_TYPES.map((type) => `.${type}`).join(',')}
                  onChange={(event: React.ChangeEvent<HTMLInputElement>) => {
                    add(event.target.files?.[0])
                    event.target.value = '' // choosing the same file again must work
                  }}
                />
              </div>
            )}
          </Section>

          <Section
            title={t('files.list')}
            action={<IconButton icon="refresh" label={t('common.refresh')} disabled={loading} onClick={() => load(projectId)} className="-my-2 -me-2" />}
          >
            {error && <Banner action={<Button variant="ghost" onClick={() => load(projectId)}>{t('common.retry')}</Button>}>{t(error)}</Banner>}
            {loading && !files.length && <Skeleton className="h-28" />}
            {!loading && !error && !files.length && !(busy && ownJob) && <EmptyState icon="folder" description={t('files.empty')} />}
            {files.length > 0 && (
              <FileList
                files={files}
                action={(file) =>
                  !file.processed && (
                    <Button variant="outline" disabled={busy} onClick={() => prepare(projectId, { fileId: file.file_id, chunkSize: DEFAULT_CHUNK_SIZE, overlapSize: DEFAULT_OVERLAP })}>
                      {t('files.prepare')}
                    </Button>
                  )
                }
              />
            )}
          </Section>

          {files.length > 0 && (
            <Disclosure icon="settings" title={t('files.advanced')} hint={t('files.advancedHint')}>
              <Advanced files={files} busy={busy} onRun={(options) => prepare(projectId, options)} />
            </Disclosure>
          )}
        </div>
        <Section title={t('files.activity')} className="self-start">
          {ownLog.length ? (
            <ul className="max-h-80 space-y-2 overflow-y-auto rounded-md border bg-muted/40 p-3 text-xs leading-5 text-muted-foreground">
              {ownLog.map((entry) => (
                <li key={entry.id} className="flex gap-3">
                  <time className="shrink-0">
                    {new Date(entry.at).toLocaleTimeString(language === 'ar' ? 'ar-u-nu-latn' : 'en', { timeStyle: 'short' })}
                  </time>
                  <span className="min-w-0 break-words text-foreground">{t(entry.key, entry.params)}</span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-muted-foreground">{t('files.noActivity')}</p>
          )}
        </Section>
      </div>
    </Page>
  )
}

/** The running file and how far it has come, one bar for each step. */
function JobCard({ job }: { job: FileJob }) {
  const { t } = useI18n()
  const current = job.stage === 'done' ? STAGES.length : STAGES.indexOf(job.stage)
  const status = [
    job.stage === 'done'
      ? t('common.done')
      : `${t('files.step', { current: current + 1, total: STAGES.length })} · ${t(`files.${job.stage}`)}`,
    job.stage === 'uploading' && !job.error && `${job.percent}%`,
    job.sections !== null && t('files.sections', { count: job.sections })
  ]
  return (
    <div className="rounded-md border border-primary/25 bg-primary/5 p-4">
      <p className="break-words font-display font-bold"><bdi>{job.name ?? t('files.all')}</bdi></p>
      <div aria-hidden="true" className="my-3 flex gap-1.5">
        {STAGES.map((stage, index) => (
          <span key={stage} className="h-1.5 flex-1 overflow-hidden rounded-full bg-primary/15">
            {index <= current && (index < current || !job.error) && (
              <span
                className={`block h-full rounded-full bg-primary transition-[width] ${index === current && stage !== 'uploading' ? 'animate-pulse' : ''}`}
                style={{ width: index === current && stage === 'uploading' ? `${job.percent}%` : '100%' }}
              />
            )}
          </span>
        ))}
      </div>
      <p role="status" className="text-muted-foreground">{status.filter(Boolean).join(' · ')}</p>
    </div>
  )
}

const CHUNK = { min: 20, max: 10_000 }

type AdvancedProps = { files: ProjectFile[]; busy: boolean; onRun: (options: Parameters<ReturnType<typeof useFilesStore.getState>['prepare']>[1]) => void }

function Advanced({ files, busy, onRun }: AdvancedProps) {
  const [fileId, setFileId] = useState('')
  const [chunk, setChunk] = useState(String(DEFAULT_CHUNK_SIZE))
  const [overlap, setOverlap] = useState(String(DEFAULT_OVERLAP))
  const [reset, setReset] = useState(false)
  const { t } = useI18n()
  const chunkSize = Number(chunk)
  const overlapSize = Number(overlap)
  const chunkValid = Number.isInteger(chunkSize) && chunkSize >= CHUNK.min && chunkSize <= CHUNK.max
  const overlapValid = overlap !== '' && Number.isInteger(overlapSize) && overlapSize >= 0 && overlapSize < chunkSize

  return (
    <div className="space-y-4">
      <FormField label={t('files.which')} hint={reset ? t('files.resetAll') : undefined}>
        {(field) => (
          // Starting over drops every file's passages, so it always covers all of them.
          <Select {...field} value={reset ? '' : fileId} disabled={reset} onChange={(e) => setFileId(e.target.value)}>
            <option value="">{t('files.all')}</option>
            {files.map((file) => <option key={file.file_id} value={file.file_id}>{displayName(file.file_id)}</option>)}
          </Select>
        )}
      </FormField>
      <div className="grid gap-4 sm:grid-cols-2">
        <FormField label={t('files.chunkSize')} hint={t('files.chunkHint')} error={chunkValid ? null : t('files.chunkRange', CHUNK)}>
          {(field) => <Input {...field} type="number" value={chunk} onChange={(e) => setChunk(e.target.value)} />}
        </FormField>
        <FormField label={t('files.overlap')} hint={t('files.overlapHint')} error={overlapValid ? null : 'files.overlapRange'}>
          {(field) => <Input {...field} type="number" value={overlap} onChange={(e) => setOverlap(e.target.value)} />}
        </FormField>
      </div>
      <label className="flex min-h-11 items-center gap-3">
        <input type="checkbox" checked={reset} onChange={(e) => setReset(e.target.checked)} className="h-5 w-5 shrink-0 accent-[hsl(var(--primary))]" />
        {t('files.reset')}
      </label>
      <Button
        disabled={busy || !chunkValid || !overlapValid}
        onClick={() => onRun({ fileId: reset ? undefined : fileId || undefined, chunkSize, overlapSize, reset })}
      >
        {t('files.prepareAgain')}
      </Button>
    </div>
  )
}
