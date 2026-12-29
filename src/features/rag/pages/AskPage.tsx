import React, { useRef, useState } from 'react'
import { errorMessage } from '../../../core/api/errors'
import { useProject } from '../../../core/hooks/useProject'
import { useI18n } from '../../../core/i18n'
import { Page } from '../../../core/layout/AppLayout'
import Answer from '../../../core/ui/Answer'
import Banner from '../../../core/ui/Banner'
import Button from '../../../core/ui/Button'
import EmptyState from '../../../core/ui/EmptyState'
import FormField from '../../../core/ui/FormField'
import IconButton from '../../../core/ui/IconButton'
import Input from '../../../core/ui/Input'
import Section from '../../../core/ui/Section'
import Textarea from '../../../core/ui/Textarea'
import { toast } from '../../../core/ui/toast'
import FeedbackButtons from '../../feedback/components/FeedbackButtons'
import VoiceRecordButton from '../../voice/components/VoiceRecordButton'
import { askQuestion, MAX_SOURCES, searchPassages, type Passage } from '../api/ragApi'
import { PassageBox } from '../components'

export default function AskPage() {
  const { projectId } = useProject()
  return <Ask key={projectId} projectId={projectId} />
}

function Ask({ projectId }: { projectId: string }) {
  const [text, setText] = useState('')
  const [limit, setLimit] = useState('5')
  const [busy, setBusy] = useState<'ask' | 'search' | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [answer, setAnswer] = useState<{ id: number; question: string; text: string } | null>(null)
  const [found, setFound] = useState<{ id: number; passages: Passage[] } | null>(null)
  const count = useRef(0)
  const { t } = useI18n()
  const sources = Number(limit)
  const limitValid = Number.isInteger(sources) && sources >= 1 && sources <= MAX_SOURCES
  const canRun = Boolean(text.trim()) && limitValid && !busy

  async function run(kind: 'ask' | 'search') {
    if (!canRun) return
    const question = text.trim()
    const id = (count.current += 1)
    setBusy(kind)
    setError(null)
    try {
      if (kind === 'ask') setAnswer({ id, question, text: await askQuestion(projectId, question, sources) })
      else setFound({ id, passages: await searchPassages(projectId, question, sources) })
    } catch (cause) {
      setError(errorMessage(cause))
    } finally {
      setBusy(null)
    }
  }

  function copy(value: string) {
    navigator.clipboard?.writeText(value).then(
      () => toast.success('common.copied'),
      () => toast.error('errors.copy')
    )
  }

  return (
    <Page kicker={t('nav.workspace')} title={t('ask.title')} description={t('ask.askHint')}>
      {error && <Banner>{t(error)}</Banner>}
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)]">
        <Section title={t('ask.question')} className="self-start">
          <form
            className="space-y-4"
            onSubmit={(event: React.FormEvent) => {
              event.preventDefault()
              void run('ask')
            }}
          >
            <div className="relative">
              <Textarea aria-label={t('ask.question')} value={text} maxLength={8000} onChange={(e) => setText(e.target.value)} className="pb-12" />
              <div className="absolute bottom-1 end-0.5">
                <VoiceRecordButton disabled={busy !== null} onText={setText} onError={setError} />
              </div>
            </div>
            <FormField label={t('ask.limit')} error={limitValid ? null : t('ask.limitRange', { max: MAX_SOURCES })} className="max-w-44">
              {(field) => <Input {...field} type="number" min={1} max={MAX_SOURCES} value={limit} onChange={(e) => setLimit(e.target.value)} />}
            </FormField>
            <div className="flex flex-wrap gap-2">
              <Button type="submit" loading={busy === 'ask'} disabled={!canRun}>{t(busy === 'ask' ? 'chat.thinking' : 'ask.ask')}</Button>
              <Button variant="outline" icon="search" loading={busy === 'search'} disabled={!canRun} onClick={() => run('search')}>
                {t(busy === 'search' ? 'ask.searching' : 'ask.search')}
              </Button>
            </div>
          </form>
        </Section>

        <Section
          title={t('ask.answer')}
          className="self-start"
          action={answer && <IconButton icon="copy" label={t('common.copy')} onClick={() => copy(answer.text)} className="-my-2 -me-2" />}
        >
          <div aria-live="polite">
            {answer ? (
              <>
                <p className="mb-3 text-muted-foreground"><bdi>{answer.question}</bdi></p>
                <Answer text={answer.text} />
              </>
            ) : (
              <EmptyState icon="chat" description={t('ask.noAnswerYet')} />
            )}
          </div>
          {answer && (
            <div className="mt-3 border-t pt-2">
              <FeedbackButtons key={answer.id} projectId={projectId} question={answer.question} answer={answer.text} />
            </div>
          )}
        </Section>
      </div>

      <Section title={t('ask.resultsTitle')} hint={found ? t('ask.results', { count: found.passages.length }) : undefined}>
        {found ? (
          <ul className="space-y-3">
            {found.passages.map((passage, index) => <PassageBox key={`${found.id}-${index}`} passage={passage} />)}
          </ul>
        ) : (
          <EmptyState icon="search" description={t('ask.noResultsYet')} />
        )}
      </Section>
    </Page>
  )
}
