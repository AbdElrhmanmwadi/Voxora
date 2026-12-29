import React, { useState } from 'react'
import { GoogleLogin } from '@react-oauth/google'
import { Link, Navigate, useLocation } from 'react-router-dom'
import { ApiClientError, errorMessage } from '../../../core/api/errors'
import { useAuth } from '../../../core/auth/AuthContext'
import { GOOGLE_CLIENT_ID } from '../../../core/config/features'
import { useI18n } from '../../../core/i18n'
import AuthLayout from '../../../core/layout/AuthLayout'
import Banner from '../../../core/ui/Banner'
import Button from '../../../core/ui/Button'
import FormField from '../../../core/ui/FormField'
import Input from '../../../core/ui/Input'
import PasswordInput from '../../../core/ui/PasswordInput'

function loginError(error: unknown): string {
  if (error instanceof ApiClientError) {
    if (error.status === 401) return 'auth.wrongCredentials'
    if (error.status === 403) return /google/i.test(error.detail) ? 'auth.usesGoogle' : 'auth.notVerified'
  }
  return errorMessage(error)
}

function googleError(error: unknown): string {
  if (error instanceof ApiClientError) {
    if (error.status === 403) return 'auth.googleNotVerified'
    if (error.status === 409) return 'auth.googleOtherAccount'
    if (error.status === 401 || error.status === 503) return 'auth.googleFailed'
  }
  return errorMessage(error)
}

export default function LoginPage() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const { login, loginWithGoogle, isAuthenticated } = useAuth()
  const { t } = useI18n()
  const from = (useLocation().state as { from?: { pathname?: string } } | null)?.from?.pathname ?? '/'

  // Also sends away someone who is already signed in.
  if (isAuthenticated) return <Navigate to={from} replace />

  async function run(signIn: () => Promise<void>, describe: (error: unknown) => string) {
    setError(null)
    setBusy(true)
    try {
      await signIn()
    } catch (cause) {
      setError(describe(cause))
      setBusy(false)
    }
  }

  return (
    <AuthLayout title={t('auth.loginTitle')} subtitle={t('auth.loginSubtitle')}>
      <form
        className="space-y-4"
        onSubmit={(event: React.FormEvent) => {
          event.preventDefault()
          void run(() => login(email.trim(), password), loginError)
        }}
      >
        <FormField label={t('auth.email')}>
          {(field) => <Input {...field} type="email" autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)} />}
        </FormField>
        <FormField label={t('auth.password')}>
          {(field) => <PasswordInput {...field} autoComplete="current-password" required value={password} onChange={(e) => setPassword(e.target.value)} />}
        </FormField>
        <Link to="/auth/forgot-password" className="inline-flex min-h-11 items-center font-medium text-primary-text underline-offset-4 hover:underline">
          {t('auth.forgot')}
        </Link>
        {error && <Banner>{t(error)}</Banner>}
        <Button type="submit" loading={busy} className="w-full">{t('auth.signIn')}</Button>
      </form>

      {GOOGLE_CLIENT_ID && (
        <div className={`mt-6 flex flex-col items-center gap-4 ${busy ? 'pointer-events-none opacity-60' : ''}`}>
          <span className="text-muted-foreground">{t('auth.or')}</span>
          <GoogleLogin
            onSuccess={({ credential }) =>
              credential ? void run(() => loginWithGoogle(credential), googleError) : setError('auth.googleFailed')
            }
            onError={() => setError('auth.googleFailed')}
            shape="rectangular"
            size="large"
            width="320"
          />
        </div>
      )}

      <p className="mt-6 text-center">
        <Link to="/register" className="inline-flex min-h-11 items-center font-medium text-primary-text underline-offset-4 hover:underline">{t('auth.noAccount')}</Link>
      </p>
    </AuthLayout>
  )
}
