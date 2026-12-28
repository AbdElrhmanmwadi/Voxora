import { useEffect, useRef, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { ApiClientError, errorMessage } from '../../../core/api/errors'
import { useI18n } from '../../../core/i18n'
import HeroLayout from '../../../core/layout/HeroLayout'
import Banner from '../../../core/ui/Banner'
import { buttonClass } from '../../../core/ui/Button'
import Spinner from '../../../core/ui/Spinner'
import { verifyEmailRequest } from '../api/authApi'

export default function VerifyEmailPage() {
  const token = useSearchParams()[0].get('token')
  const [state, setState] = useState<'loading' | 'done' | { error: string }>(token ? 'loading' : { error: 'auth.verifyInvalid' })
  // The link works once, so the page must never send it twice.
  const sent = useRef(false)
  const { t } = useI18n()

  useEffect(() => {
    if (!token || sent.current) return
    sent.current = true
    verifyEmailRequest(token).then(
      () => setState('done'),
      (error) =>
        setState({ error: error instanceof ApiClientError && error.status === 401 ? 'auth.verifyInvalid' : errorMessage(error) })
    )
  }, [token])

  return (
    <HeroLayout narrow title={t(state === 'done' ? 'auth.verifiedTitle' : 'auth.verifyTitle')}>
      <div className="space-y-6">
        {state === 'loading' && <p role="status" className="flex items-center gap-3"><Spinner />{t('auth.verifying')}</p>}
        {state === 'done' && <Banner tone="success">{t('auth.verifiedBody')}</Banner>}
        {typeof state === 'object' && <Banner>{t(state.error)}</Banner>}
        {state !== 'loading' && <Link to="/login" className={buttonClass('primary', 'w-full')}>{t('auth.backToSignIn')}</Link>}
      </div>
    </HeroLayout>
  )
}
