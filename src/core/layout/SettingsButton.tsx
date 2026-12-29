import { useState } from 'react'
import { useAuth } from '../auth/AuthContext'
import { useI18n, useTheme, type Language, type Theme } from '../i18n'
import Button from '../ui/Button'
import ConfirmDialog from '../ui/ConfirmDialog'
import Dialog from '../ui/Dialog'
import IconButton from '../ui/IconButton'
import Segmented from '../ui/Segmented'

/** `withSignOut` also shows signing out beside the button, where there is room. */
export default function SettingsButton({ withSignOut }: { withSignOut?: boolean }) {
  const [open, setOpen] = useState<'settings' | 'signOut' | null>(null)
  const { t, language, setLanguage } = useI18n()
  const { theme, setTheme } = useTheme()
  const { isAuthenticated, user, logout } = useAuth()

  return (
    <>
      <IconButton icon="settings" label={t('settings.title')} onClick={() => setOpen('settings')} />
      {withSignOut && (
        <Button variant="ghost" className="hidden sm:inline-flex" onClick={() => setOpen('signOut')}>{t('settings.signOut')}</Button>
      )}
      {open === 'settings' && (
        <Dialog title={t('settings.title')} onClose={() => setOpen(null)}>
          <div className="space-y-5">
            <Segmented<Language>
              label={t('settings.language')}
              value={language}
              onChange={setLanguage}
              options={[{ value: 'en', label: 'English' }, { value: 'ar', label: 'العربية' }]}
            />
            <Segmented<Theme>
              label={t('settings.appearance')}
              value={theme}
              onChange={setTheme}
              options={(['light', 'dark', 'system'] as const).map((value) => ({ value, label: t(`settings.${value}`) }))}
            />
            {isAuthenticated && (
              <div className="border-t pt-5">
                {user?.email && <p className="mb-3 break-all text-muted-foreground">{user.email}</p>}
                <Button variant="outline" icon="logout" className="w-full" onClick={() => setOpen('signOut')}>
                  {t('settings.signOut')}
                </Button>
              </div>
            )}
          </div>
        </Dialog>
      )}
      {open === 'signOut' && (
        <ConfirmDialog
          title={t('settings.signOutTitle')}
          body={t('settings.signOutBody')}
          action={t('settings.signOut')}
          onConfirm={logout}
          onClose={() => setOpen(null)}
        />
      )}
    </>
  )
}
