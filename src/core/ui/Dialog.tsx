import React, { useEffect, useId, useRef } from 'react'
import { useI18n } from '../i18n'
import { cn } from '../utils/cn'
import IconButton from './IconButton'

type Props = { title: string; onClose: () => void; className?: string; children: React.ReactNode }

/** Modal box. Mounted means open; the browser handles focus and Escape. */
export default function Dialog({ title, onClose, className, children }: Props) {
  const ref = useRef<HTMLDialogElement>(null)
  const id = useId()
  const { t } = useI18n()

  useEffect(() => {
    const dialog = ref.current
    dialog?.showModal()
    return () => dialog?.close()
  }, [])

  return (
    <dialog
      ref={ref}
      aria-labelledby={id}
      onCancel={(event) => {
        event.preventDefault()
        onClose()
      }}
      onMouseDown={(event) => event.target === ref.current && onClose()}
      className={cn(
        'm-auto w-[calc(100%-2rem)] max-w-md rounded-lg border bg-background p-0 text-foreground backdrop:bg-black/50',
        className
      )}
    >
      <div className="p-6">
        <div className="mb-4 flex items-start justify-between gap-3">
          <h2 id={id} className="font-display text-lg font-bold">{title}</h2>
          <IconButton icon="close" label={t('common.close')} onClick={onClose} className="-me-2 -mt-1.5" />
        </div>
        {children}
      </div>
    </dialog>
  )
}
