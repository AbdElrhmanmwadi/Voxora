import axios, { AxiosError, type AxiosResponse, type InternalAxiosRequestConfig } from 'axios'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { getAccessToken, getRefreshToken, setTokens } from '../auth/authStorage'
import axiosClient from './axiosClient'
import { filenameFromContentDisposition } from './downloadBlob'
import { messageFor } from './errors'
import { createSseReader, postStream, type StreamEvent } from './stream'

function reply(config: InternalAxiosRequestConfig, status: number, data: unknown = {}): AxiosResponse {
  const response = { config, status, data, statusText: '', headers: {} }
  if (status >= 400) throw new AxiosError('refused', undefined, config, undefined, response)
  return response
}

describe('session refresh', () => {
  beforeEach(() => {
    setTokens('old', 'refresh-1')
    axiosClient.defaults.adapter = async (config) =>
      reply(config, config.headers.Authorization === 'Bearer new' ? 200 : 401, { ok: true })
  })

  it('refreshes once for requests refused together, then repeats them', async () => {
    const post = vi.spyOn(axios, 'post').mockResolvedValue({ data: { access_token: 'new', refresh_token: 'refresh-2' } })
    const replies = await Promise.all([axiosClient.get('/a'), axiosClient.get('/b')])
    expect(replies.map((response) => response.status)).toEqual([200, 200])
    expect(post).toHaveBeenCalledTimes(1)
    expect(getRefreshToken()).toBe('refresh-2')
  })

  it('stays signed in when the server is down', async () => {
    vi.spyOn(axios, 'post').mockImplementation(async () => reply({} as InternalAxiosRequestConfig, 503))
    await expect(axiosClient.get('/a')).rejects.toMatchObject({ message: 'errors.server' })
    expect(getAccessToken()).toBe('old')
  })

  it('signs out when the refresh token is refused', async () => {
    vi.spyOn(axios, 'post').mockImplementation(async () => reply({} as InternalAxiosRequestConfig, 401))
    await expect(axiosClient.get('/a')).rejects.toMatchObject({ message: 'errors.sessionExpired' })
    expect(getAccessToken()).toBeNull()
  })
})

describe('event stream', () => {
  const stream = (...parts: string[]) =>
    new Response(new Blob(parts).stream(), { headers: { 'content-type': 'text/event-stream' } })

  it('reads events cut anywhere, with either line ending', () => {
    const events: StreamEvent[] = []
    const reader = createSseReader((event) => events.push(event))
    for (const char of 'event: delta\r\ndata: {"text":"a"}\r\n\r\nevent: done\ndata: {"answer":"b"}') reader.push(char)
    reader.end()
    expect(events).toEqual([
      { event: 'delta', payload: { text: 'a' } },
      { event: 'done', payload: { answer: 'b' } }
    ])
  })

  it('reports an answer that was cut off', async () => {
    vi.stubGlobal('fetch', async () => stream('event: delta\ndata: {"text":"a"}\n\n'))
    await expect(postStream('/x', {}, () => {}, new AbortController().signal)).rejects.toMatchObject({ message: 'errors.cut' })
  })

  it('reports an error sent inside the stream', async () => {
    vi.stubGlobal('fetch', async () => stream('event: error\ndata: {"detail":"rag_answer_failed"}\n\n'))
    await expect(postStream('/x', {}, () => {}, new AbortController().signal)).rejects.toMatchObject({ message: 'errors.noAnswer' })
  })
})

it('turns server replies into texts people can read', () => {
  expect(messageFor(undefined)).toBe('errors.network')
  expect(messageFor(400, { signal: 'file_type_not_supported' })).toBe('errors.fileType')
  expect(messageFor(422, { detail: [{ loc: ['body'] }] })).toBe('errors.invalidInput')
  expect(messageFor(500, { detail: 'Traceback' })).toBe('errors.server')
})

it('reads the file name of a download', () => {
  expect(filenameFromContentDisposition("attachment; filename*=UTF-8''%D9%85%D9%84%D9%81.txt", 'x')).toBe('ملف.txt')
  expect(filenameFromContentDisposition('attachment; filename="a b.txt"', 'x')).toBe('a b.txt')
  expect(filenameFromContentDisposition(undefined, 'x')).toBe('x')
})
