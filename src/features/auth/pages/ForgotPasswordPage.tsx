import React, { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { errorMessage } from '../../../core/api/errors'
import { useI18n } from '../../../core/i18n'
import HeroLayout from '../../../core/layout/HeroLayout'
import Banner from '../../../core/ui/Banner'
import Button from '../../../core/ui/Button'
import FormField from '../../../core/ui/FormField'
import Input from '../../../core/ui/Input'
import { requestPasswordResetRequest } from '../api/authApi'

const RESEND_SECONDS = 30

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [sent, setSent] = useState(false)
  const [busy, setBusy] = useState(false)
  const [wait, setWait] = useState(0)
  const { t } = useI18n()

  useEffect(() => {
    if (!wait) return
    const timer = setTimeout(() => setWait(wait - 1), 1000)
    return () => clearTimeout(timer)
  }, [wait])

  async function submit(event: React.FormEvent) {
    event.preventDefault()
    setError(null)
    setBusy(true)
    try {
      await requestPasswordResetRequest(email.trim())
      setSent(true)
      setWait(RESEND_SECONDS)
    } catch (cause) {
      setError(errorMessage(cause))
    } finally {
      setBusy(false)
    }
  }

  return (
    <HeroLayout narrow title={t('auth.forgotTitle')} subtitle={t('auth.forgotSubtitle')}>
      <form onSubmit={submit} className="space-y-4">
        <FormField label={t('auth.email')}>
          {(field) => <Input {...field} type="email" autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)} />}
        </FormField>
        {sent && <Banner tone="success">{t('auth.resetSent')}</Banner>}
        {error && <Banner>{t(error)}</Banner>}
        <Button type="submit" loading={busy} disabled={wait > 0} className="w-full">
          {wait ? t('auth.resendIn', { seconds: wait }) : t('auth.sendLink')}
        </Button>
      </form>
      <p className="mt-6 text-center">
        <Link to="/login" className="inline-flex min-h-11 items-center font-medium text-primary underline-offset-4 hover:underline">{t('auth.backToSignIn')}</Link>
      </p>
    </HeroLayout>
  )
}
