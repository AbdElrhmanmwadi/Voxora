import { useCallback, useEffect, useRef, useState } from 'react'

function microphoneError(error: unknown): string {
  switch (error instanceof DOMException ? error.name : '') {
    case 'NotAllowedError':
    case 'SecurityError':
      return 'errors.micBlocked'
    case 'NotFoundError':
    case 'OverconstrainedError':
      return 'errors.micMissing'
    case 'NotReadableError':
      return 'errors.micBusy'
    default:
      return 'errors.micGeneric'
  }
}

const release = (stream: MediaStream) => stream.getTracks().forEach((track) => track.stop())

export default function useAudioRecorder() {
  const recorder = useRef<MediaRecorder | null>(null)
  const mounted = useRef(true)
  const [recording, setRecording] = useState(false)
  const [seconds, setSeconds] = useState(0)

  /** Returns a message key if recording could not start. */
  const start = useCallback(async (): Promise<string | null> => {
    if (recorder.current) return null
    // Browsers hide the microphone on pages that are not HTTPS or localhost.
    if (!navigator.mediaDevices?.getUserMedia || !window.MediaRecorder) return 'errors.micUnavailable'
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
      // The page may have been left while the permission question was open.
      if (!mounted.current || recorder.current) {
        release(stream)
        return null
      }
      recorder.current = new MediaRecorder(stream)
      recorder.current.start()
      setSeconds(0)
      setRecording(true)
      return null
    } catch (error) {
      return microphoneError(error)
    }
  }, [])

  const stop = useCallback((): Promise<Blob> => {
    const active = recorder.current
    recorder.current = null
    setRecording(false)
    if (!active) return Promise.resolve(new Blob())
    return new Promise((resolve) => {
      const chunks: Blob[] = []
      active.ondataavailable = (event) => chunks.push(event.data)
      active.onstop = () => {
        release(active.stream)
        // Chrome records WebM and Safari MP4: keep the type it really has.
        resolve(new Blob(chunks, { type: active.mimeType || 'audio/webm' }))
      }
      active.stop()
    })
  }, [])

  useEffect(() => {
    if (!recording) return
    const timer = setInterval(() => setSeconds((value) => value + 1), 1000)
    return () => clearInterval(timer)
  }, [recording])

  useEffect(() => {
    mounted.current = true
    return () => {
      mounted.current = false
      if (recorder.current) release(recorder.current.stream)
      recorder.current = null
    }
  }, [])

  return { start, stop, recording, seconds }
}
