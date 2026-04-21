import { Navigate } from 'react-router-dom'
import { LoginForm } from '../components/auth/LoginForm'
import { useAuth } from '../hooks/useAuth'
import './LoginPage.css'

export function LoginPage() {
  const { user, initializing, login } = useAuth()

  if (initializing) {
    return (
      <div className="login-page">
        <div className="app-loading" role="status">
          Đang tải…
        </div>
      </div>
    )
  }

  if (user) {
    return <Navigate to="/" replace />
  }

  return (
    <div className="login-page">
      <div className="login-page__card">
        <LoginForm onSubmit={login} />
      </div>
    </div>
  )
}
