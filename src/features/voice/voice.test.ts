import { expect, it, vi } from 'vitest'
import { audioFilename } from './api/voiceApi'
import { createAudioQueue } from './audioQueue'

it('names a recording after its real format', () => {
  expect(audioFilename('audio/webm;codecs=opus')).toBe('recording.webm')
  expect(audioFilename('audio/mp4')).toBe('recording.m4a') // Safari
  expect(() => audioFilename('text/plain')).toThrow('errors.audioType')
})

it('plays clips in order and skips a broken one only once', async () => {
  const played: string[] = []
  const clips: { onended?: () => void; onerror?: () => void }[] = []
  vi.stubGlobal(
    'Audio',
    class {
      onended?: () => void
      onerror?: () => void
      constructor(private src: string) {
        clips.push(this)
      }
      play() {
        played.push(this.src)
        if (this.src !== 'broken') return Promise.resolve()
        this.onerror?.()
        return Promise.reject(new Error('broken'))
      }
      pause() {}
    }
  )
  const playing: boolean[] = []
  const queue = createAudioQueue((value) => playing.push(value))
  queue.enqueue({ seq: 0, src: 'a' })
  queue.enqueue({ seq: 2, src: 'c' })
  queue.enqueue({ seq: 1, src: 'broken' })
  clips[0].onended?.()
  await Promise.resolve()
  await Promise.resolve()
  expect(played).toEqual(['a', 'broken', 'c'])
  clips[2].onended?.()
  expect(playing.at(-1)).toBe(false)
})
