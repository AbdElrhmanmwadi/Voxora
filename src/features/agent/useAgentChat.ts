import { useCallback, useEffect, useRef, useState } from 'react'
import { ApiClientError, errorMessage } from '../../core/api/errors'
import type { Passage } from '../rag/api/ragApi'
import * as api from './agentApi'

export interface ChatMessage {
  id: number
  role: 'user' | 'assistant'
  content: string
  sources: Passage[]
  state: 'done' | 'streaming' | 'stopped' | 'failed'
  error?: string
}

const storageKey = (projectId: string) => `rag:agentSession:${projectId}`

function rememberSession(projectId: string, sessionId: number | null) {
  try {
    if (sessionId) sessionStorage.setItem(storageKey(projectId), String(sessionId))
    else sessionStorage.removeItem(storageKey(projectId))
  } catch {
    // Storage is blocked: the chat is still in the history list.
  }
}

function recallSession(projectId: string): number | null {
  try {
    return Number(sessionStorage.getItem(storageKey(projectId))) || null
  } catch {
    return null
  }
}

let messageCount = 0
const newMessage = (message: Partial<ChatMessage> & Pick<ChatMessage, 'role'>): ChatMessage => ({
  id: (messageCount += 1),
  content: '',
  sources: [],
  state: 'done',
  ...message
})

const settle = (all: ChatMessage[]) =>
  all.map((message) => (message.state === 'streaming' ? { ...message, state: 'stopped' as const } : message))

/** One project's chat. Mount it with `key={projectId}`. */
export default function useAgentChat(projectId: string) {
  const [messages, setMessages] = useState<ChatMessage[]>([])
  const [sessions, setSessions] = useState<api.Session[]>([])
  const [sessionId, setSessionId] = useState<number | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  // Opening a chat, starting one and sending each replace what ran before, so
  // a late reply can never land in the wrong conversation.
  const active = useRef<AbortController | null>(null)

  const begin = useCallback(() => {
    active.current?.abort()
    active.current = new AbortController()
    setError(null)
    setLoading(false)
    setMessages(settle)
    return active.current.signal
  }, [])

  const showSession = useCallback(
    (id: number | null) => {
      setSessionId(id)
      rememberSession(projectId, id)
    },
    [projectId]
  )

  const loadSessions = useCallback(async () => {
    try {
      setSessions(await api.listSessions(projectId))
    } catch (cause) {
      // A project gets its record with the first upload; until then it has no chats.
      if (!(cause instanceof ApiClientError && cause.status === 404)) setError(errorMessage(cause))
    }
  }, [projectId])

  const openSession = useCallback(
    async (id: number) => {
      const signal = begin()
      setLoading(true)
      try {
        const saved = await api.getMessages(projectId, id)
        if (signal.aborted) return
        setMessages(
          saved.map(({ role, content, metadata }) => newMessage({ role, content, sources: metadata?.sources ?? [] }))
        )
        showSession(id)
      } catch (cause) {
        if (signal.aborted) return
        setError(errorMessage(cause))
        if (cause instanceof ApiClientError && cause.status === 404) showSession(null)
      }
      setLoading(false)
    },
    [begin, projectId, showSession]
  )

  const startNew = useCallback(() => {
    begin()
    setMessages([])
    showSession(null)
  }, [begin, showSession])

  const removeSession = async (id: number) => {
    try {
      await api.deleteSession(projectId, id)
      if (id === sessionId) startNew()
      await loadSessions()
    } catch (cause) {
      setError(errorMessage(cause))
    }
  }

  const send = async (text: string, history = messages) => {
    const signal = begin()
    const reply = newMessage({ role: 'assistant', state: 'streaming' })
    setMessages([...history, newMessage({ role: 'user', content: text }), reply])
    const patch = (change: (message: ChatMessage) => Partial<ChatMessage>) => {
      if (!signal.aborted) {
        setMessages((all) => all.map((message) => (message.id === reply.id ? { ...message, ...change(message) } : message)))
      }
    }
    try {
      await api.streamChat(
        projectId,
        text,
        sessionId,
        {
          onStart: (id, sources) => {
            if (!signal.aborted && id) showSession(id)
            patch(() => ({ sources }))
          },
          onDelta: (chunk) => patch((message) => ({ content: message.content + chunk })),
          onDone: (answer) => patch((message) => ({ content: answer || message.content, state: 'done' }))
        },
        signal
      )
    } catch (cause) {
      patch(() => ({ state: 'failed', error: errorMessage(cause) }))
    }
    if (!signal.aborted) await loadSessions()
  }

  const stop = () => {
    active.current?.abort()
    setMessages(settle)
    void loadSessions()
  }

  /** Asks the last question again, in place of its failed answer. */
  const retry = () => {
    const question = messages.at(-2)
    if (question?.role === 'user') void send(question.content, messages.slice(0, -2))
  }

  useEffect(() => {
    const saved = recallSession(projectId)
    if (saved) void openSession(saved)
    void loadSessions()
    return () => active.current?.abort()
  }, [projectId, openSession, loadSessions])

  const streaming = messages.at(-1)?.state === 'streaming'
  return { messages, sessions, sessionId, loading, streaming, error, openSession, startNew, removeSession, send, stop, retry }
}
