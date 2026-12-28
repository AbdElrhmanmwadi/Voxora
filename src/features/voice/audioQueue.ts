export interface AudioClip {
  seq: number
  src: string
}

/** Plays the sentences of a spoken answer one after another, never overlapping. */
export function createAudioQueue(onPlaying: (playing: boolean) => void = () => {}) {
  let queue: AudioClip[] = []
  let current: HTMLAudioElement | null = null

  function playNext() {
    const next = queue.shift()
    if (!next) {
      current = null
      onPlaying(false)
      return
    }
    const audio = new Audio(next.src)
    current = audio
    onPlaying(true)
    // A clip that cannot play reports it twice (error event and rejected play),
    // and a stopped clip reports it late. Only the current clip may advance.
    const advance = () => {
      if (current === audio) playNext()
    }
    audio.onended = advance
    audio.onerror = advance
    audio.play().catch(advance)
  }

  return {
    enqueue(clip: AudioClip) {
      queue.push(clip)
      queue.sort((a, b) => a.seq - b.seq)
      if (!current) playNext()
    },
    stop() {
      queue = []
      const playing = current
      current = null
      playing?.pause()
      onPlaying(false)
    }
  }
}
