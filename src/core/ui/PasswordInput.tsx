import React, { useState } from 'react'
import { useI18n } from '../i18n'
import IconButton from './IconButton'
import Input from './Input'

export default function PasswordInput(props: Omit<React.InputHTMLAttributes<HTMLInputElement>, 'type'>) {
  const [visible, setVisible] = useState(false)
  const { t } = useI18n()
  return (
    <div className="relative">
      <Input {...props} type={visible ? 'text' : 'password'} className="pe-12" />
      <IconButton
        icon={visible ? 'eyeOff' : 'eye'}
        label={t(visible ? 'auth.hidePassword' : 'auth.showPassword')}
        onClick={() => setVisible((value) => !value)}
        className="absolute end-0.5 top-1/2 -translate-y-1/2 text-muted-foreground"
      />
    </div>
  )
}
