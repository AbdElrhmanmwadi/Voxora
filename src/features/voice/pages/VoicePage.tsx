import { useEffect, useState } from 'react'
import { useProject } from '../../../core/hooks/useProject'
import { useI18n } from '../../../core/i18n'
import { Page } from '../../../core/layout/AppLayout'
import Answer from '../../../core/ui/Answer'
import Banner from '../../../core/ui/Banner'
import Button from '../../../core/ui/Button'
import Icon from '../../../core/ui/Icon'
import Section from '../../../core/ui/Section'
import Spinner from '../../../core/ui/Spinner'
import useAudioRecorder from '../hooks/useAudioRecorder'
import { useVoiceStore } from '../store/useVoiceStore'

export default function VoicePage() {
  const { projectId } = useProject()
  const { t } = useI18n()
  const { start, stop: stopRecording, recording, seconds } = useAudioRecorder()
  const { audio, transcript, answer, clips, streaming, playing, error, send, replay, stop, reset } = useVoiceStore()
  const [micError, setMicError] = useState<string | null>(null)
  const [recordingUrl, setRecordingUrl] = useState<string | null>(null)

  // Leaving the page or the project ends the answer and its sound.
  useEffect(() => reset, [projectId, reset])

  useEffect(() => {
    if (!audio) return setRecordingUrl(null)
    const url = URL.createObjectURL(audio)
    setRecordingUrl(url)
    return () => URL.revokeObjectURL(url)
  }, [audio])

  async function toggle() {
    if (recording) await send(projectId, await stopRecording())
    else {
      stop()
      setMicError(await start())
    }
  }

  const clock = `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`

  return (
    <Page kicker={t('nav.workspace')} title={t('nav.voice')} description={t('voice.hint')}>
      <Section title={t('voice.title')}>
        <div className="flex flex-col items-center gap-4 py-4 text-center">
          <button
            type="button"
            onClick={toggle}
            disabled={streaming}
            aria-label={t(recording ? 'voice.stopRecording' : 'voice.record')}
            className={`flex h-24 w-24 items-center justify-center rounded-full transition disabled:opacity-60 ${recording ? 'animate-pulse bg-danger text-background' : 'bg-primary text-primary-foreground hover:bg-primary/90'}`}
          >
            {streaming ? <Spinner className="h-8 w-8" /> : <Icon name={recording ? 'stop' : 'mic'} className="h-9 w-9" />}
          </button>
          <p role="status" className="font-medium">
            {recording ? t('voice.recording') : streaming ? t(transcript ? 'voice.answering' : 'voice.transcribing') : t('voice.tap')}
          </p>
          {recording && <p className="text-muted-foreground">{clock}</p>}
          {streaming && <Button variant="outline" icon="stop" onClick={stop}>{t('chat.stop')}</Button>}
        </div>
        {micError && <Banner>{t(micError)}</Banner>}
        {recordingUrl && <audio src={recordingUrl} controls aria-label={t('voice.lastRecording')} className="mt-2 w-full" />}
      </Section>

      {error && (
        <Banner action={audio && <Button variant="ghost" className="!text-danger" onClick={() => send(projectId, audio)}>{t('common.retry')}</Button>}>
          {t(error)}
        </Banner>
      )}

      {(transcript || answer) && (
        <section aria-label={t('ask.answer')} className="space-y-4">
          {transcript && (
            <div className="flex justify-end">
              <p dir="auto" className="max-w-[85%] break-words rounded-md bg-primary px-4 py-2.5 text-primary-foreground">{transcript}</p>
            </div>
          )}
          {answer && (
            <div className="rounded-md border bg-card px-4 py-3">
              <Answer text={answer} />
              {clips.length > 0 && !streaming && (
                <Button variant="outline" icon={playing ? 'stop' : 'play'} className="mt-3" onClick={playing ? stop : replay}>
                  {t(playing ? 'voice.stopPlaying' : 'voice.listen')}
                </Button>
              )}
            </div>
          )}
        </section>
      )}
    </Page>
  )
}
