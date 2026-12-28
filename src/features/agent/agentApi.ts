import axiosClient from '../../core/api/axiosClient'
import { postStream } from '../../core/api/stream'
import type { Passage } from '../rag/api/ragApi'

export interface Session {
  session_id: number
  title: string
  updated_at?: string | null
}

export interface SavedMessage {
  role: 'user' | 'assistant'
  content: string
  metadata?: { sources?: Passage[] } | null
}

const sessionsPath = (projectId: string) => `/api/v1/agent/sessions/${projectId}`

export async function listSessions(projectId: string): Promise<Session[]> {
  const { data } = await axiosClient.get<{ sessions: Session[] }>(sessionsPath(projectId))
  return data.sessions
}

export async function getMessages(projectId: string, sessionId: number): Promise<SavedMessage[]> {
  const { data } = await axiosClient.get<{ session: { messages: SavedMessage[] } }>(`${sessionsPath(projectId)}/${sessionId}`)
  return data.session.messages
}

export async function deleteSession(projectId: string, sessionId: number): Promise<void> {
  await axiosClient.delete(`${sessionsPath(projectId)}/${sessionId}`)
}

export interface ChatHandlers {
  /** Sources arrive before the first word of the answer. */
  onStart: (sessionId: number | null, sources: Passage[]) => void
  onDelta: (text: string) => void
  onDone: (answer: string) => void
}

export function streamChat(
  projectId: string,
  message: string,
  sessionId: number | null,
  handlers: ChatHandlers,
  signal: AbortSignal
) {
  return postStream(
    `/api/v1/agent/chat/${projectId}`,
    { message, stream: true, ...(sessionId ? { session_id: sessionId } : {}) },
    ({ event, payload }) => {
      if (event === 'meta') {
        handlers.onStart((payload.session_id as number) ?? null, (payload.sources as Passage[]) ?? [])
      } else if (event === 'delta') handlers.onDelta(String(payload.text ?? ''))
      else if (event === 'done') handlers.onDone(String(payload.answer ?? ''))
    },
    signal
  )
}
