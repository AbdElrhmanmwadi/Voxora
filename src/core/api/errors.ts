import { AxiosError } from 'axios'

/**
 * `message` is either a translation key (`errors.network`) or text from the
 * server. `t()` returns unknown keys unchanged, so `t(error.message)` is always
 * what the reader should see.
 */
export class ApiClientError extends Error {
  constructor(
    message: string,
    readonly status?: number,
    readonly data?: unknown
  ) {
    super(message)
    this.name = 'ApiClientError'
  }

  /** What the server itself said, for callers that need to tell cases apart. */
  get detail(): string {
    const body = asRecord(this.data)
    return firstString(body.detail, body.message, body.signal, body.status) ?? ''
  }
}

// The server answers with machine-readable signals or fixed English sentences.
const KNOWN: Record<string, string> = {
  file_type_not_supported: 'errors.fileType',
  file_size_exceeded: 'errors.fileSize',
  file_upload_failed: 'errors.upload',
  file_process_failed: 'errors.noText',
  'file id not found': 'errors.fileMissing',
  'no file error': 'errors.noFiles',
  'insert _into_vectordb_error': 'errors.index',
  vector_search_failed: 'errors.search',
  rag_answer_failed: 'errors.noAnswer',
  stt_failed: 'errors.notUnderstood',
  stt_timeout: 'errors.speechTimeout',
  voice_chat_timeout: 'errors.speechTimeout',
  voice_chat_failed: 'errors.voice',
  tts_failed: 'errors.voice',
  translation_failed: 'errors.translation',
  'project not found': 'errors.projectMissing',
  'translation job not found': 'errors.translationMissing',
  'agent session not found': 'errors.chatMissing',
  'email or username already registered': 'errors.registered',
  'the answer was cut off. please try again.': 'errors.cut',
  'no text could be read from this file.': 'errors.noText',
  'the ai service has reached its usage limit. please try again later.': 'errors.aiLimit',
  'the ai service is not available right now. please try again later.': 'errors.aiDown'
}

function asRecord(value: unknown): Record<string, unknown> {
  return value && typeof value === 'object' && !Array.isArray(value) ? (value as Record<string, unknown>) : {}
}

function firstString(...values: unknown[]): string | undefined {
  return values.find((value): value is string => typeof value === 'string' && value.trim() !== '')
}

/** Key for a sentence or signal of the server that the app has its own words for. */
export const knownMessage = (text: string): string | undefined => KNOWN[text.trim().toLowerCase()]

/** Message for a failed response, whichever client made the request. */
export function messageFor(status: number | undefined, data?: unknown): string {
  const body = asRecord(data)
  for (const value of [body.detail, body.message, body.signal, body.status]) {
    const known = typeof value === 'string' ? knownMessage(value) : undefined
    if (known) return known
  }
  if (status === undefined) return 'errors.network'
  if (status === 401) return 'errors.sessionExpired'
  if (status === 403) return 'errors.noAccess'
  if (status === 404) return 'errors.notFound'
  if (status === 413) return 'errors.fileSize'
  if (status === 422) return 'errors.invalidInput'
  if (status === 429) return 'errors.tooMany'
  if (status >= 500) return 'errors.server'
  return firstString(body.detail, body.message) ?? 'errors.generic'
}

export function toApiError(error: unknown): Error {
  if (error instanceof AxiosError) {
    const status = error.response?.status
    return new ApiClientError(messageFor(status, error.response?.data), status, error.response?.data)
  }
  return error instanceof Error ? error : new Error('errors.generic')
}

export function errorMessage(error: unknown): string {
  // A plain Error is a bug or a browser message, never something to show.
  return error instanceof ApiClientError ? error.message : 'errors.generic'
}
