import { createBrowserRouter, Navigate, Outlet, useRouteError } from 'react-router-dom'
import ProtectedRoute from './core/auth/ProtectedRoute'
import { VOICE_ENABLED } from './core/config/features'
import AppLayout from './core/layout/AppLayout'
import AuthLayout from './core/layout/AuthLayout'
import { useI18n } from './core/i18n'
import { buttonClass } from './core/ui/Button'
import AgentChatPage from './features/agent/AgentChatPage'
import ForgotPasswordPage from './features/auth/pages/ForgotPasswordPage'
import LoginPage from './features/auth/pages/LoginPage'
import RegisterPage from './features/auth/pages/RegisterPage'
import ResetPasswordPage from './features/auth/pages/ResetPasswordPage'
import VerifyEmailPage from './features/auth/pages/VerifyEmailPage'
import FilesPage from './features/files/pages/FilesPage'
import OverviewPage from './features/projects/pages/OverviewPage'
import ProjectsPage from './features/projects/pages/ProjectsPage'
import AskPage from './features/rag/pages/AskPage'
import TranslatePage from './features/translation/pages/TranslatePage'
import VoicePage from './features/voice/pages/VoicePage'

function MessagePage({ message }: { message: string }) {
  const { t } = useI18n()
  return (
    <AuthLayout title={t(message)}>
      <a href="/" className={buttonClass()}>{t('nav.projects')}</a>
    </AuthLayout>
  )
}

function CrashPage() {
  console.error(useRouteError())
  return <MessagePage message="errors.generic" />
}

const router = createBrowserRouter([
  {
    element: <Outlet />,
    errorElement: <CrashPage />,
    children: [
      { path: '/login', element: <LoginPage /> },
      { path: '/register', element: <RegisterPage /> },
      { path: '/auth/verify-email', element: <VerifyEmailPage /> },
      { path: '/auth/forgot-password', element: <ForgotPasswordPage /> },
      { path: '/auth/reset-password', element: <ResetPasswordPage /> },
      {
        element: <ProtectedRoute><AppLayout /></ProtectedRoute>,
        children: [
          { path: '/', element: <ProjectsPage /> },
          {
            path: '/projects/:projectId',
            children: [
              { index: true, element: <OverviewPage /> },
              { path: 'chat', element: <AgentChatPage /> },
              // The chat's address before the redesign.
              { path: 'agent', element: <Navigate to="../chat" replace /> },
              { path: 'files', element: <FilesPage /> },
              { path: 'ask', element: <AskPage /> },
              { path: 'translate', element: <TranslatePage /> },
              { path: 'voice', element: VOICE_ENABLED ? <VoicePage /> : <Navigate to="../ask" replace /> }
            ]
          }
        ]
      },
      { path: '*', element: <MessagePage message="errors.pageMissing" /> }
    ]
  }
])

export default router
