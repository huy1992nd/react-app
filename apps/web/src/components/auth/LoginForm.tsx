import { useState, type FormEvent } from 'react'
import { ApiError } from '../../lib/api/client'

type Props = {
  onSubmit: (email: string, password: string) => Promise<void>
  disabled?: boolean
}

export function LoginForm({ onSubmit, disabled }: Props) {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [pending, setPending] = useState(false)

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    setError(null)
    setPending(true)
    try {
      await onSubmit(email.trim(), password)
    } catch (err) {
      if (err instanceof ApiError) {
        setError(err.message)
      } else {
        setError('Không thể đăng nhập. Thử lại sau.')
      }
    } finally {
      setPending(false)
    }
  }

  const busy = pending || disabled

  return (
    <form className="login-form" onSubmit={handleSubmit} noValidate>
      <h1 className="login-form__title">Đăng nhập</h1>
      <p className="login-form__hint">Dùng tài khoản từ API (seed admin).</p>

      <label className="login-form__field">
        <span>Email</span>
        <input
          name="email"
          type="email"
          autoComplete="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
          disabled={busy}
        />
      </label>

      <label className="login-form__field">
        <span>Mật khẩu</span>
        <input
          name="password"
          type="password"
          autoComplete="current-password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
          minLength={8}
          disabled={busy}
        />
      </label>

      {error ? (
        <p className="login-form__error" role="alert">
          {error}
        </p>
      ) : null}

      <button type="submit" className="login-form__submit" disabled={busy}>
        {pending ? 'Đang đăng nhập…' : 'Đăng nhập'}
      </button>
    </form>
  )
}
