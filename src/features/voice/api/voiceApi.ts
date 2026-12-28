import axiosClient from '../../../core/api/axiosClient'
import { ApiClientError } from '../../../core/api/errors'
import { postStream } from '../../../core/api/stream'

// The server reads the format from the file name, so an upload needs a real one.
const EXTENSIONS: Record<string, string> = {
  'audio/webm': 'webm',
  'video/webm': 'webm',
  'audio/ogg': 'ogg',
  'audio/wav': 'wav',
  'audio/x-wav': 'wav',
  'audio/mp4': 'm4a',
  'audio/x-m4a': 'm4a',
  'audio/mpeg': 'mp3',
  'audio/aac': 'aac',
  'audio/flac': 'flac'
}

export function audioFilename(type: string): string {
  const extension = EXTENSIONS[type.split(';')[0].trim().toLowerCase()]
  if (!extension) throw new ApiClientError('errors.audioType')
  return `recording.${extension}`
}

function audioForm(audio: Blob) {
  if (!audio.size) throw new ApiClientError('errors.noRecording')
  const form = new FormData()
  form.append('audio', audio, audioFilename(audio.type))
  return form
}

export async function transcribe(audio: Blob): Promise<string> {
  const { data } = await axiosClient.post<{ text?: string }>('/api/v1/voice/stt', audioForm(audio), {
    headers: { 'Content-Type': 'multipart/form-data' }
  })
  const text = data.text?.trim()
  if (!text) throw new ApiClientError('errors.notUnderstood')
  return text
}

export interface VoiceHandlers {
  onTranscript: (text: string) => void
  onDelta: (text: string) => void
  onAudio: (clip: { seq: number; src: string }) => void
  onDone: (answer: string) => void
}

/** Speech in; transcript, answer text and spoken sentences out, as they are ready. */
export async function askByVoice(projectId: string, audio: Blob, handlers: VoiceHandlers, signal: AbortSignal) {
  const form = audioForm(audio)
  form.append('stream', 'true')
  await postStream(
    `/api/v1/voice/chat/${projectId}`,
    form,
    ({ event, payload }) => {
      if (event === 'transcript') handlers.onTranscript(String(payload.text ?? ''))
      else if (event === 'delta') handlers.onDelta(String(payload.text ?? ''))
      else if (event === 'done') handlers.onDone(String(payload.answer ?? ''))
      else if (event === 'audio' && payload.audio_base64) {
        const type = payload.mime_type ?? 'audio/wav'
        handlers.onAudio({ seq: Number(payload.seq ?? 0), src: `data:${type};base64,${payload.audio_base64}` })
      }
    },
    signal
  )
}
