import { useState } from 'react'
import { errorMessage } from '../api/errors'
import { useI18n } from '../i18n'
import Banner from './Banner'
import Button from './Button'
import Dialog from './Dialog'

type Props = { title: string; body: string; action: string; onConfirm: () => Promise<void> | void; onClose: () => void }

export default function ConfirmDialog({ title, body, action, onConfirm, onClose }: Props) {
  const { t } = useI18n()
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function confirm() {
    setBusy(true)
    setError(null)
    try {
      await onConfirm()
      onClose()
    } catch (cause) {
      setError(errorMessage(cause))
      setBusy(false)
    }
  }

  return (
    <Dialog title={title} onClose={onClose}>
      <p className="text-muted-foreground">{body}</p>
      {error && <Banner className="mt-4">{t(error)}</Banner>}
      <div className="mt-6 flex flex-wrap justify-end gap-2">
        <Button variant="ghost" onClick={onClose}>{t('common.cancel')}</Button>
        <Button variant="danger" loading={busy} onClick={confirm}>{action}</Button>
      </div>
    </Dialog>
  )
}
