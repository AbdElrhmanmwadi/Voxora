import { useI18n } from '../i18n'
import Icon from './Icon'
import IconButton from './IconButton'
import { useToastStore } from './toast'

export default function Toaster() {
  const { toasts, dismiss } = useToastStore()
  const { t } = useI18n()
  return (
    <div aria-live="polite" className="pointer-events-none fixed inset-x-0 bottom-24 z-50 flex flex-col items-center gap-2 px-4 md:bottom-6">
      {toasts.map((toast) => (
        <div key={toast.id} className="pointer-events-auto flex max-w-md items-center gap-3 rounded-full bg-foreground py-1.5 pe-2 ps-5 text-background shadow-lg">
          <Icon name={toast.variant === 'success' ? 'check' : 'alert'} />
          <span className="break-words">{t(toast.text)}</span>
          <IconButton icon="close" label={t('common.dismiss')} onClick={() => dismiss(toast.id)} />
        </div>
      ))}
    </div>
  )
}
