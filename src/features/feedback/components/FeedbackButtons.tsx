import { useState } from 'react'
import { errorMessage } from '../../../core/api/errors'
import { useI18n } from '../../../core/i18n'
import Banner from '../../../core/ui/Banner'
import Button from '../../../core/ui/Button'
import IconButton from '../../../core/ui/IconButton'
import Textarea from '../../../core/ui/Textarea'
import { submitFeedback, type FeedbackRating } from '../api/feedbackApi'

type Props = { projectId: string; question: string; answer: string; sessionId?: number | null }

/** Rates one answer. Give it a `key` that changes with the answer. */
export default function FeedbackButtons({ projectId, question, answer, sessionId }: Props) {
  const [state, setState] = useState<'idle' | 'commenting' | 'sending' | 'sent'>('idle')
  const [comment, setComment] = useState('')
  const [error, setError] = useState<string | null>(null)
  const { t } = useI18n()

  async function send(rating: FeedbackRating) {
    setState('sending')
    setError(null)
    try {
      await submitFeedback(projectId, { question, answer, rating, sessionId, comment: comment.trim() })
      setState('sent')
    } catch (cause) {
      setError(errorMessage(cause))
      setState(rating === -1 ? 'commenting' : 'idle')
    }
  }

  if (state === 'sent') return <p role="status" className="flex min-h-11 items-center text-muted-foreground">{t('feedback.thanks')}</p>

  return (
    <div>
      <div className="flex min-h-11 items-center gap-1 text-muted-foreground">
        <span className="me-1">{t('feedback.prompt')}</span>
        <IconButton icon="thumbUp" label={t('feedback.helpful')} disabled={state === 'sending'} onClick={() => send(1)} />
        <IconButton icon="thumbDown" label={t('feedback.notHelpful')} disabled={state === 'sending'} aria-expanded={state === 'commenting'} onClick={() => setState('commenting')} />
      </div>
      {error && <Banner className="my-2">{t(error)}</Banner>}
      {state === 'commenting' && (
        <div className="mt-2 space-y-3">
          <Textarea autoFocus aria-label={t('feedback.comment')} placeholder={t('feedback.comment')} maxLength={2000} value={comment} onChange={(e) => setComment(e.target.value)} />
          <div className="flex flex-wrap gap-2">
            <Button onClick={() => send(-1)}>{t('feedback.send')}</Button>
            <Button variant="ghost" onClick={() => setState('idle')}>{t('common.cancel')}</Button>
          </div>
        </div>
      )}
    </div>
  )
}
