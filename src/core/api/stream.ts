import { getAccessToken } from '../auth/authStorage'
import { API_BASE_URL } from '../config/features'
import { refreshAccessToken } from './axiosClient'
import { ApiClientError, messageFor } from './errors'

export type StreamEvent = { event: string; payload: Record<string, unknown> }

export function parseSseBlock(block: string): StreamEvent | null {
  let event = ''
  const data: string[] = []
  for (const line of block.split('\n')) {
    if (line.startsWith('event:')) event = line.slice(6).trim()
    else if (line.startsWith('data:')) data.push(line.slice(5).trimStart())
  }
  if (!data.length) return null
  try {
    return { event, payload: JSON.parse(data.join('\n')) }
  } catch {
    return null
  }
}

/** Splits a growing text into complete events; keeps the unfinished rest. */
export function createSseReader(onEvent: (event: StreamEvent) => void) {
  let buffer = ''
  const emit = (block: string) => {
    const parsed = parseSseBlock(block)
    if (parsed) onEvent(parsed)
  }
  return {
    push(text: string) {
      buffer = (buffer + text).replace(/\r\n/g, '\n')
      const blocks = buffer.split('\n\n')
      buffer = blocks.pop() ?? ''
      blocks.forEach(emit)
    },
    end() {
      if (buffer.trim()) emit(buffer)
      buffer = ''
    }
  }
}

/**
 * POSTs and reads a server-sent event stream until `done`. EventSource cannot
 * send a body or an Authorization header, so this uses fetch.
 * Throws ApiClientError for a refused request, an `error` event or a cut stream.
 */
export async function postStream(
  path: string,
  body: FormData | object,
  onEvent: (event: StreamEvent) => void,
  signal: AbortSignal
): Promise<void> {
  const isForm = body instanceof FormData
  const send = (token: string | null) =>
    fetch(API_BASE_URL + path, {
      method: 'POST',
      // The browser adds the multipart boundary itself.
      headers: {
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...(isForm ? {} : { 'Content-Type': 'application/json' })
      },
      body: isForm ? body : JSON.stringify(body),
      signal
    })

  let finished = false
  try {
    const token = getAccessToken()
    let response = await send(token)
    if (response.status === 401) response = await send(await refreshAccessToken(token))

    if (!response.ok || !response.body || !response.headers.get('content-type')?.includes('text/event-stream')) {
      const data = await response.json().catch(() => null)
      throw new ApiClientError(response.ok ? 'errors.generic' : messageFor(response.status, data), response.status, data)
    }

    const reader = createSseReader((event) => {
      if (event.event === 'error') {
        const data = { detail: event.payload.detail }
        throw new ApiClientError(messageFor(400, data), undefined, data)
      }
      if (event.event === 'done') finished = true
      onEvent(event)
    })
    const chunks = response.body.getReader()
    const decoder = new TextDecoder()
    for (;;) {
      const { done, value } = await chunks.read()
      if (done) break
      reader.push(decoder.decode(value, { stream: true }))
    }
    reader.end()
  } catch (error) {
    if (signal.aborted || error instanceof ApiClientError) throw error
    throw new ApiClientError('errors.network')
  }
  if (!finished) throw new ApiClientError('errors.cut')
}
