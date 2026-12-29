import { create } from 'zustand'
import { errorMessage } from '../../../core/api/errors'
import { onSignOut } from '../../../core/auth/authStorage'
import { askByVoice } from '../api/voiceApi'
import { createAudioQueue, type AudioClip } from '../audioQueue'

interface VoiceState {
  projectId: string | null
  audio: Blob | null
  transcript: string
  answer: string
  clips: AudioClip[]
  streaming: boolean
  playing: boolean
  error: string | null
  send: (projectId: string, audio: Blob) => Promise<void>
  replay: () => void
  /** Stops the answer and its sound, and keeps the text that arrived. */
  stop: () => void
  reset: () => void
}

const empty = {
  projectId: null,
  audio: null,
  transcript: '',
  answer: '',
  clips: [],
  streaming: false,
  playing: false,
  error: null
}

let controller: AbortController | null = null

export const useVoiceStore = create<VoiceState>((set, get) => {
  const player = createAudioQueue((playing) => set({ playing }))

  return {
    ...empty,
    send: async (projectId, audio) => {
      get().stop()
      const own = new AbortController()
      controller = own
      const ifCurrent = (patch: (state: VoiceState) => Partial<VoiceState>) => {
        if (controller === own) set(patch)
      }
      set({ ...empty, projectId, audio, streaming: true })
      try {
        await askByVoice(
          projectId,
          audio,
          {
            onTranscript: (transcript) => ifCurrent(() => ({ transcript })),
            onDelta: (text) => ifCurrent((state) => ({ answer: state.answer + text })),
            onDone: (answer) => ifCurrent((state) => ({ answer: answer || state.answer })),
            onAudio: (clip) => {
              if (controller !== own) return
              set((state) => ({ clips: [...state.clips, clip] }))
              player.enqueue(clip)
            }
          },
          own.signal
        )
      } catch (error) {
        if (!own.signal.aborted) ifCurrent(() => ({ error: errorMessage(error) }))
      } finally {
        ifCurrent(() => ({ streaming: false }))
      }
    },
    replay: () => {
      player.stop()
      get().clips.forEach(player.enqueue)
    },
    stop: () => {
      controller?.abort()
      controller = null
      player.stop()
      set({ streaming: false })
    },
    reset: () => {
      get().stop()
      set(empty)
    }
  }
})

onSignOut(() => useVoiceStore.getState().reset())
