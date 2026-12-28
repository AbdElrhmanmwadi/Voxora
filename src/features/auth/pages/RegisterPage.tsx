import React, { useState } from 'react'
import { Link } from 'react-router-dom'
import { errorMessage } from '../../../core/api/errors'
import { useI18n } from '../../../core/i18n'
import HeroLayout from '../../../core/layout/HeroLayout'
import Banner from '../../../core/ui/Banner'
import Button, { buttonClass } from '../../../core/ui/Button'
import FormField from '../../../core/ui/FormField'
import Input from '../../../core/ui/Input'
import PasswordInput from '../../../core/ui/PasswordInput'
import { registerRequest } from '../api/authApi'
import { PASSWORD, passwordValid } from '../passwordRule'

const USERNAME = /^[A-Za-z0-9_.-]{3,80}$/

export default function RegisterPage() {
  const [email, setEmail] = useState('')
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [checked, setChecked] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const [done, setDone] = useState(false)
  const { t } = useI18n()

  async function submit(event: React.FormEvent) {
    event.preventDefault()
    setChecked(true)
    setError(null)
    if (!USERNAME.test(username.trim()) || !passwordValid(password)) return
    setBusy(true)
    try {
      await registerRequest({ email: email.trim(), username: username.trim(), password })
      setDone(true)
    } catch (cause) {
      setError(errorMessage(cause))
    } finally {
      setBusy(false)
    }
  }

  if (done) {
    return (
      <HeroLayout narrow title={t('auth.checkEmailTitle')} subtitle={t('auth.checkEmailSubtitle')}>
        <p className="mb-6">{t('auth.checkEmailBody', { email })}</p>
        <Link to="/login" className={buttonClass('primary', 'w-full')}>{t('auth.backToSignIn')}</Link>
      </HeroLayout>
    )
  }

  return (
    <HeroLayout narrow title={t('auth.registerTitle')} subtitle={t('auth.registerSubtitle')}>
      <form onSubmit={submit} className="space-y-4">
        <FormField label={t('auth.email')}>
          {(field) => <Input {...field} type="email" autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)} />}
        </FormField>
        <FormField label={t('auth.username')} hint={t('auth.usernameRule')} error={checked && !USERNAME.test(username.trim()) ? 'auth.usernameRule' : null}>
          {(field) => <Input {...field} autoComplete="username" required value={username} onChange={(e) => setUsername(e.target.value)} />}
        </FormField>
        <FormField label={t('auth.password')} hint={t('auth.passwordRule', PASSWORD)} error={checked && !passwordValid(password) ? t('auth.passwordRule', PASSWORD) : null}>
          {(field) => <PasswordInput {...field} autoComplete="new-password" required value={password} onChange={(e) => setPassword(e.target.value)} />}
        </FormField>
        {error && <Banner>{t(error)}</Banner>}
        <Button type="submit" loading={busy} className="w-full">{t('auth.createAccount')}</Button>
      </form>
      <p className="mt-6 text-center">
        <Link to="/login" className="inline-flex min-h-11 items-center font-medium text-primary underline-offset-4 hover:underline">{t('auth.haveAccount')}</Link>
      </p>
    </HeroLayout>
  )
}
