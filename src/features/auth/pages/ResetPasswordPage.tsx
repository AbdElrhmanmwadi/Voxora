import React, { useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { ApiClientError, errorMessage } from '../../../core/api/errors'
import { clearTokens } from '../../../core/auth/authStorage'
import { useI18n } from '../../../core/i18n'
import HeroLayout from '../../../core/layout/HeroLayout'
import Banner from '../../../core/ui/Banner'
import Button, { buttonClass } from '../../../core/ui/Button'
import FormField from '../../../core/ui/FormField'
import PasswordInput from '../../../core/ui/PasswordInput'
import { resetPasswordRequest } from '../api/authApi'
import { PASSWORD, passwordValid } from '../passwordRule'

export default function ResetPasswordPage() {
  const token = useSearchParams()[0].get('token')
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [checked, setChecked] = useState(false)
  // A link that is missing, expired or used needs a new link, not another try.
  const [linkError, setLinkError] = useState(token ? null : 'auth.linkInvalid')
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const [done, setDone] = useState(false)
  const { t } = useI18n()

  async function submit(event: React.FormEvent) {
    event.preventDefault()
    setChecked(true)
    setError(null)
    if (!token || !passwordValid(password) || password !== confirm) return
    setBusy(true)
    try {
      await resetPasswordRequest(token, password)
      clearTokens()
      setDone(true)
    } catch (cause) {
      if (cause instanceof ApiClientError && cause.status === 401) {
        setLinkError(/expired/i.test(cause.detail) ? 'auth.linkExpired' : 'auth.linkInvalid')
      } else setError(errorMessage(cause))
    } finally {
      setBusy(false)
    }
  }

  if (done) {
    return (
      <HeroLayout narrow title={t('auth.changedTitle')} subtitle={t('auth.changedSubtitle')}>
        <Link to="/login" className={buttonClass('primary', 'w-full')}>{t('auth.signIn')}</Link>
      </HeroLayout>
    )
  }

  return (
    <HeroLayout narrow title={t('auth.resetTitle')} subtitle={t('auth.resetSubtitle')}>
      {linkError ? (
        <div className="space-y-4">
          <Banner>{t(linkError)}</Banner>
          <Link to="/auth/forgot-password" className={buttonClass('primary', 'w-full')}>{t('auth.requestLink')}</Link>
        </div>
      ) : (
        <form onSubmit={submit} className="space-y-4">
          <FormField label={t('auth.newPassword')} hint={t('auth.passwordRule', PASSWORD)} error={checked && !passwordValid(password) ? t('auth.passwordRule', PASSWORD) : null}>
            {(field) => <PasswordInput {...field} autoComplete="new-password" required value={password} onChange={(e) => setPassword(e.target.value)} />}
          </FormField>
          <FormField label={t('auth.confirmPassword')} error={checked && password !== confirm ? 'auth.mismatch' : null}>
            {(field) => <PasswordInput {...field} autoComplete="new-password" required value={confirm} onChange={(e) => setConfirm(e.target.value)} />}
          </FormField>
          {error && <Banner>{t(error)}</Banner>}
          <Button type="submit" loading={busy} className="w-full">{t('auth.saveNewPassword')}</Button>
        </form>
      )}
    </HeroLayout>
  )
}
