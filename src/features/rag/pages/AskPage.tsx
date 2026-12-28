import React, { useRef, useState } from 'react'
import { errorMessage } from '../../../core/api/errors'
import { useProject } from '../../../core/hooks/useProject'
import { useI18n } from '../../../core/i18n'
import { ProjectPage } from '../../../core/layout/ProjectLayout'
import Answer from '../../../core/ui/Answer'
import Banner from '../../../core/ui/Banner'
import Button from '../../../core/ui/Button'
import FormField from '../../../core/ui/FormField'
import Input from '../../../core/ui/Input'
import Section from '../../../core/ui/Section'
import Segmented from '../../../core/ui/Segmented'
import Textarea from '../../../core/ui/Textarea'
import { toast } from '../../../core/ui/toast'
import FeedbackButtons from '../../feedback/components/FeedbackButtons'
import VoiceRecordButton from '../../voice/components/VoiceRecordButton'
import { askQuestion, MAX_SOURCES, searchPassages, type Passage } from '../api/ragApi'
import { PassageBox } from '../components'

type Mode = 'answer' | 'passages'
type Result = { id: number; question: string; answer?: string; passages?: Passage[] }

export default function AskPage() {
  const { projectId } = useProject()
  return <Ask key={projectId} projectId={projectId} />
}

function Ask({ projectId }: { projectId: string }) {
  const [mode, setMode] = useState<Mode>('answer')
  const [text, setText] = useState('')
  const [limit, setLimit] = useState('5')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [results, setResults] = useState<Partial<Record<Mode, Result>>>({})
  const count = useRef(0)
  const { t } = useI18n()
  const sources = Number(limit)
  const limitValid = Number.isInteger(sources) && sources >= 1 && sources <= MAX_SOURCES
  const result = results[mode]
  const asking = mode === 'answer'

  async function submit(event: React.FormEvent) {
    event.preventDefault()
    const question = text.trim()
    if (!question || !limitValid || busy) return
    setBusy(true)
    setError(null)
    try {
      const found = asking
        ? { answer: await askQuestion(projectId, question, sources) }
        : { passages: await searchPassages(projectId, question, sources) }
      setResults((all) => ({ ...all, [mode]: { id: (count.current += 1), question, ...found } }))
    } catch (cause) {
      setError(errorMessage(cause))
    } finally {
      setBusy(false)
    }
  }

  return (
    <ProjectPage title={t('ask.title')}>
      <fieldset disabled={busy} className="contents">
        <Segmented<Mode>
          hideLabel
          label={t('ask.mode')}
          value={mode}
          onChange={(next) => {
            setMode(next)
            setError(null)
          }}
          options={[{ value: 'answer', label: t('ask.modeAnswer') }, { value: 'passages', label: t('ask.modePassages') }]}
        />
      </fieldset>

      <Section title={t(asking ? 'ask.askTitle' : 'ask.searchTitle')} hint={t(asking ? 'ask.askHint' : 'ask.searchHint')}>
        <form onSubmit={submit} className="space-y-4">
          <FormField label={t(asking ? 'ask.question' : 'ask.query')}>
            {(field) => (
              <div className="relative">
                <Textarea {...field} value={text} maxLength={8000} onChange={(e) => setText(e.target.value)} className="pe-14" />
                <div className="absolute end-1.5 top-1.5">
                  <VoiceRecordButton disabled={busy} onText={setText} onError={setError} />
                </div>
              </div>
            )}
          </FormField>
          <FormField
            label={t(asking ? 'ask.sourcesToUse' : 'ask.resultLimit')}
            error={limitValid ? null : t('ask.limitRange', { max: MAX_SOURCES })}
            className="max-w-52"
          >
            {(field) => <Input {...field} type="number" min={1} max={MAX_SOURCES} value={limit} onChange={(e) => setLimit(e.target.value)} />}
          </FormField>
          <Button type="submit" loading={busy} disabled={!text.trim() || !limitValid} className="w-full">
            {busy ? t(asking ? 'chat.thinking' : 'ask.searching') : t(asking ? 'ask.ask' : 'ask.search')}
          </Button>
        </form>
      </Section>

      {error && <Banner>{t(error)}</Banner>}
      <div aria-live="polite" aria-busy={busy}>
        {result?.answer !== undefined && (
          <Section
            title={t('ask.answer')}
            action={
              <Button
                variant="ghost"
                icon="copy"
                onClick={() =>
                  navigator.clipboard?.writeText(result.answer ?? '').then(
                    () => toast.success('common.copied'),
                    () => toast.error('errors.copy')
                  )
                }
              >
                {t('common.copy')}
              </Button>
            }
          >
            <p className="mb-3 text-muted-foreground"><bdi>{result.question}</bdi></p>
            <Answer text={result.answer} />
            <div className="mt-3 border-t pt-2">
              <FeedbackButtons key={result.id} projectId={projectId} question={result.question} answer={result.answer} />
            </div>
          </Section>
        )}
        {result?.passages && (
          <Section plain title={t('ask.results', { count: result.passages.length })}>
            <ul className="space-y-3">
              {result.passages.map((passage, index) => <PassageBox key={`${result.id}-${index}`} passage={passage} />)}
            </ul>
          </Section>
        )}
      </div>
    </ProjectPage>
  )
}
