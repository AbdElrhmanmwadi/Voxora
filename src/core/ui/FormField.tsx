import React, { useId } from 'react'
import { useI18n } from '../i18n'

type ControlProps = { id: string; 'aria-invalid'?: true; 'aria-describedby'?: string }

type Props = {
  label: string
  hint?: string
  error?: string | null
  className?: string
  /** Gets the id and aria attributes that tie the control to its texts. */
  children: (props: ControlProps) => React.ReactNode
}

export default function FormField({ label, hint, error, className, children }: Props) {
  const id = useId()
  const { t } = useI18n()
  const note = error ? t(error) : hint
  return (
    <div className={className}>
      <label htmlFor={id} className="mb-1.5 block font-display font-semibold">{label}</label>
      {children({ id, 'aria-invalid': error ? true : undefined, 'aria-describedby': note ? `${id}-note` : undefined })}
      {note && (
        <p id={`${id}-note`} className={`mt-1.5 text-xs leading-5 ${error ? 'text-danger' : 'text-muted-foreground'}`}>{note}</p>
      )}
    </div>
  )
}
