import { useState } from 'react'
import { errorMessage } from '../../../core/api/errors'
import { VOICE_ENABLED } from '../../../core/config/features'
import { useI18n } from '../../../core/i18n'
import IconButton from '../../../core/ui/IconButton'
import Spinner from '../../../core/ui/Spinner'
import { transcribe } from '../api/voiceApi'
import useAudioRecorder from '../hooks/useAudioRecorder'

type Props = {
  disabled?: boolean
  onText: (text: string) => void
  /** Receives null when a new attempt starts. */
  onError: (message: string | null) => void
}

/** Microphone that turns speech into text for the field beside it. */
export default function VoiceRecordButton({ disabled, onText, onError }: Props) {
  const { start, stop, recording } = useAudioRecorder()
  const [transcribing, setTranscribing] = useState(false)
  const { t } = useI18n()

  if (!VOICE_ENABLED) return null

  async function finish() {
    setTranscribing(true)
    try {
      onText(await transcribe(await stop()))
    } catch (error) {
      onError(errorMessage(error))
    } finally {
      setTranscribing(false)
    }
  }

  if (transcribing) {
    return (
      <span role="status" className="flex h-11 w-11 shrink-0 items-center justify-center text-primary-text">
        <Spinner />
        <span className="sr-only">{t('voice.transcribing')}</span>
      </span>
    )
  }
  return (
    <IconButton
      icon={recording ? 'stop' : 'mic'}
      label={t(recording ? 'voice.stopRecording' : 'voice.dictate')}
      disabled={disabled && !recording}
      onClick={async () => (recording ? finish() : onError(await start()))}
      className={recording ? 'animate-pulse bg-danger text-background' : 'text-muted-foreground'}
    />
  )
}
