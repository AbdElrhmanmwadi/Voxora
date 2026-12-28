import React, { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { useProject } from '../../core/hooks/useProject'
import { useI18n } from '../../core/i18n'
import { ProjectPage } from '../../core/layout/ProjectLayout'
import Answer from '../../core/ui/Answer'
import Banner from '../../core/ui/Banner'
import Button, { buttonClass } from '../../core/ui/Button'
import ConfirmDialog from '../../core/ui/ConfirmDialog'
import Dialog from '../../core/ui/Dialog'
import EmptyState from '../../core/ui/EmptyState'
import Icon from '../../core/ui/Icon'
import IconButton from '../../core/ui/IconButton'
import Spinner from '../../core/ui/Spinner'
import { cn } from '../../core/utils/cn'
import FeedbackButtons from '../feedback/components/FeedbackButtons'
import { useFilesStore } from '../files/store/useFilesStore'
import { Sources } from '../rag/components'
import VoiceRecordButton from '../voice/components/VoiceRecordButton'
import type { Session } from './agentApi'
import useAgentChat, { type ChatMessage } from './useAgentChat'

const MAX_LENGTH = 8000

export default function AgentChatPage() {
  const { projectId } = useProject()
  return <Chat key={projectId} projectId={projectId} />
}

function Chat({ projectId }: { projectId: string }) {
  const chat = useAgentChat(projectId)
  const { t } = useI18n()
  const { files, loading: filesLoading, error: filesError, projectId: filesProject, load } = useFilesStore()
  const [showHistory, setShowHistory] = useState(false)
  const [deleting, setDeleting] = useState<Session | null>(null)
  const noFiles = filesProject === projectId && !filesLoading && !filesError && files.length === 0

  useEffect(() => {
    void load(projectId)
  }, [load, projectId])

  const history = (
    <History
      sessions={chat.sessions}
      current={chat.sessionId}
      onOpen={(id) => {
        setShowHistory(false)
        void chat.openSession(id)
      }}
      onDelete={(session) => {
        setShowHistory(false)
        setDeleting(session)
      }}
    />
  )

  return (
    <ProjectPage
      fixed
      title={t('nav.chat')}
      actions={
        <>
          <span className="lg:hidden"><IconButton icon="history" label={t('chat.history')} onClick={() => setShowHistory(true)} /></span>
          <IconButton icon="plus" label={t('chat.new')} onClick={chat.startNew} />
        </>
      }
    >
      <div className="flex h-full">
        <div className="flex min-w-0 flex-1 flex-col">
          <Messages chat={chat} projectId={projectId} noFiles={noFiles} />
          <Composer streaming={chat.streaming} disabled={chat.loading} onSend={(text) => void chat.send(text)} onStop={chat.stop} />
        </div>
        <aside aria-label={t('chat.history')} className="hidden w-72 shrink-0 overflow-y-auto border-s p-4 lg:block">
          <h2 className="mb-2 px-3 text-lg font-semibold">{t('chat.history')}</h2>
          {history}
        </aside>
      </div>
      {showHistory && <Dialog title={t('chat.history')} onClose={() => setShowHistory(false)}>{history}</Dialog>}
      {deleting && (
        <ConfirmDialog
          title={t('chat.deleteTitle')}
          body={t('chat.deleteBody')}
          action={t('common.delete')}
          onConfirm={() => chat.removeSession(deleting.session_id)}
          onClose={() => setDeleting(null)}
        />
      )}
    </ProjectPage>
  )
}

function Messages({ chat, projectId, noFiles }: { chat: ReturnType<typeof useAgentChat>; projectId: string; noFiles: boolean }) {
  const { messages, loading, error } = chat
  const { t } = useI18n()
  const box = useRef<HTMLDivElement>(null)
  const follow = useRef(true)
  const last = messages.at(-1)

  // A new message always scrolls into view; growing text only if the reader is at the end.
  useLayoutEffect(() => {
    follow.current = true
  }, [messages.length])
  useLayoutEffect(() => {
    if (follow.current && box.current) box.current.scrollTop = box.current.scrollHeight
  }, [messages])

  return (
    <div
      ref={box}
      onScroll={({ currentTarget: el }) => {
        follow.current = el.scrollHeight - el.scrollTop - el.clientHeight < 60
      }}
      className="min-h-0 flex-1 overflow-y-auto"
    >
      <div className="mx-auto max-w-3xl space-y-4 px-4 py-6 sm:px-8">
        {error && <Banner>{t(error)}</Banner>}
        {loading && (
          <p role="status" className="flex items-center justify-center gap-3 py-10 text-muted-foreground"><Spinner />{t('common.loading')}</p>
        )}
        {!loading && messages.length === 0 && (
          noFiles ? (
            <EmptyState
              icon="folder"
              title={t('chat.noFiles')}
              description={t('chat.noFilesHint')}
              action={<Link to={`/projects/${projectId}/files`} className={buttonClass()}><Icon name="plus" />{t('files.add')}</Link>}
            />
          ) : (
            <EmptyState icon="chat" title={t('chat.empty')} description={t('chat.emptyHint')} />
          )
        )}
        {messages.map((message, index) => (
          <Message
            key={message.id}
            message={message}
            question={messages[index - 1]?.content ?? ''}
            projectId={projectId}
            sessionId={chat.sessionId}
            onRetry={message === last ? chat.retry : undefined}
          />
        ))}
        {/* One announcement per finished answer, not one per word. */}
        <p role="status" className="sr-only">{last?.role === 'assistant' && last.state === 'done' ? last.content : ''}</p>
      </div>
    </div>
  )
}

type MessageProps = { message: ChatMessage; question: string; projectId: string; sessionId: number | null; onRetry?: () => void }

function Message({ message, question, projectId, sessionId, onRetry }: MessageProps) {
  const { t } = useI18n()
  if (message.role === 'user') {
    return (
      <div className="flex justify-end">
        <p dir="auto" className="max-w-[85%] whitespace-pre-wrap break-words rounded-card rounded-ee-md bg-bubble px-5 py-3 text-field-foreground">
          {message.content}
        </p>
      </div>
    )
  }
  return (
    <article>
      <div className="rounded-card rounded-es-md bg-card px-5 py-4">
        {message.content && <Answer text={message.content} />}
        {message.state === 'streaming' && !message.content && (
          <p className="flex items-center gap-3 text-muted-foreground"><Spinner />{t('chat.thinking')}</p>
        )}
        {message.state === 'stopped' && <p className="mt-2 text-sm text-muted-foreground">{t('chat.stopped')}</p>}
        {message.state === 'failed' && (
          <Banner className={message.content ? 'mt-3' : undefined} action={onRetry && <Button variant="ghost" onClick={onRetry} className="!text-danger">{t('common.retry')}</Button>}>
            {t(message.error ?? 'errors.generic')}
          </Banner>
        )}
        {message.state !== 'streaming' && <Sources sources={message.sources} />}
      </div>
      {message.state === 'done' && message.content && question && (
        <div className="px-2 pt-1">
          <FeedbackButtons projectId={projectId} question={question} answer={message.content} sessionId={sessionId} />
        </div>
      )}
    </article>
  )
}

function Composer({ streaming, disabled, onSend, onStop }: { streaming: boolean; disabled: boolean; onSend: (text: string) => void; onStop: () => void }) {
  const [text, setText] = useState('')
  const [voiceError, setVoiceError] = useState<string | null>(null)
  const field = useRef<HTMLTextAreaElement>(null)
  const { t } = useI18n()
  const canSend = !disabled && !streaming && Boolean(text.trim())

  useLayoutEffect(() => {
    const el = field.current
    if (!el) return
    el.style.height = 'auto'
    el.style.height = `${Math.min(el.scrollHeight, 160)}px`
  }, [text])

  function submit() {
    if (!canSend) return
    onSend(text.trim())
    setText('')
    field.current?.focus()
  }

  function handleKey(event: React.KeyboardEvent) {
    // Enter also confirms a word in Arabic and Asian input methods.
    if (event.key !== 'Enter' || event.shiftKey || event.nativeEvent.isComposing) return
    event.preventDefault()
    submit()
  }

  return (
    <div className="mx-auto w-full max-w-3xl shrink-0 px-4 pb-4 pt-2 sm:px-8 md:pb-6">
      {voiceError && <Banner className="mb-2">{t(voiceError)}</Banner>}
      <div className="flex items-end gap-2">
        <div className="flex min-w-0 flex-1 items-end rounded-[1.75rem] bg-card pe-1.5 focus-within:outline focus-within:outline-2 focus-within:outline-primary">
          <textarea
            ref={field}
            // Empty, it would show the hint left to right in Arabic.
            dir={text ? 'auto' : undefined}
            rows={1}
            value={text}
            maxLength={MAX_LENGTH}
            aria-label={t('chat.placeholder')}
            placeholder={t('chat.placeholder')}
            onChange={(e) => setText(e.target.value)}
            onKeyDown={handleKey}
            className="min-h-14 min-w-0 flex-1 resize-none bg-transparent px-5 py-4 placeholder:text-muted-foreground focus:outline-none"
          />
          <div className="py-1.5">
            <VoiceRecordButton disabled={disabled || streaming} onError={setVoiceError} onText={(spoken) => setText((typed) => (typed ? `${typed} ${spoken}` : spoken))} />
          </div>
        </div>
        <button
          type="button"
          onClick={streaming ? onStop : submit}
          disabled={!streaming && !canSend}
          aria-label={t(streaming ? 'chat.stop' : 'chat.send')}
          title={t(streaming ? 'chat.stop' : 'chat.send')}
          className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground transition hover:opacity-90 disabled:bg-muted disabled:text-muted-foreground"
        >
          <Icon name={streaming ? 'stop' : 'arrowUp'} className="h-6 w-6" />
        </button>
      </div>
      {text.length > MAX_LENGTH - 500 && <p className="mt-1 px-5 text-sm text-muted-foreground">{text.length} / {MAX_LENGTH}</p>}
    </div>
  )
}

type HistoryProps = { sessions: Session[]; current: number | null; onOpen: (id: number) => void; onDelete: (session: Session) => void }

function History({ sessions, current, onOpen, onDelete }: HistoryProps) {
  const { t, language } = useI18n()
  if (!sessions.length) return <p className="px-3 py-2 text-muted-foreground">{t('chat.noHistory')}</p>
  return (
    <ul className="space-y-1">
      {sessions.map((session) => {
        const active = session.session_id === current
        const title = session.title || t('chat.untitled')
        return (
          <li key={session.session_id} className={cn('flex items-center rounded-control', active ? 'bg-lime text-lime-foreground' : 'hover:bg-card')}>
            <button type="button" aria-current={active || undefined} onClick={() => onOpen(session.session_id)} className="min-h-14 min-w-0 flex-1 rounded-control px-3 py-2 text-start">
              <bdi className="block truncate font-medium">{title}</bdi>
              {session.updated_at && (
                <span className={cn('block text-sm', !active && 'text-muted-foreground')}>{timeAgo(session.updated_at, language)}</span>
              )}
            </button>
            <IconButton icon="trash" label={t('chat.deleteOf', { title })} onClick={() => onDelete(session)} />
          </li>
        )
      })}
    </ul>
  )
}

function timeAgo(iso: string, language: string) {
  // The server sends UTC, sometimes without saying so.
  const time = new Date(/[zZ]|[+-]\d\d:\d\d$/.test(iso) ? iso : `${iso}Z`).getTime()
  const minutes = Math.round((time - Date.now()) / 60_000)
  const format = new Intl.RelativeTimeFormat(language === 'ar' ? 'ar-u-nu-latn' : 'en', { numeric: 'auto' })
  if (minutes > -60) return format.format(Math.min(0, minutes), 'minute')
  if (minutes > -60 * 24) return format.format(Math.round(minutes / 60), 'hour')
  return format.format(Math.round(minutes / 60 / 24), 'day')
}
