import { useState } from 'react'
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom'
import Logo from '../components/Logo'
import { useApp } from '../context/AppContext'

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export default function Auth({ mode }) {
  const isRegister = mode === 'register'
  const { user, login, register, notify } = useApp()
  const navigate = useNavigate()
  const location = useLocation()
  const from = location.state?.from ?? '/library'
  const info = location.state?.message

  const [form, setForm] = useState({ name: '', email: '', password: '', confirm: '' })
  const [errors, setErrors] = useState({})
  const [formError, setFormError] = useState('')

  if (user) return <Navigate to={from} replace />

  const set = (field) => (e) => setForm((f) => ({ ...f, [field]: e.target.value }))

  const validate = () => {
    const next = {}
    if (isRegister && form.name.trim().length < 2) next.name = 'Enter your full name.'
    if (!EMAIL_RE.test(form.email.trim())) next.email = 'Enter a valid email address.'
    if (form.password.length < 6) next.password = 'Use at least 6 characters.'
    if (isRegister && form.confirm !== form.password) next.confirm = 'Passwords do not match.'
    return next
  }

  const onSubmit = (e) => {
    e.preventDefault()
    const found = validate()
    setErrors(found)
    setFormError('')
    if (Object.keys(found).length) return

    const result = isRegister
      ? register({ name: form.name, email: form.email, password: form.password })
      : login(form.email, form.password)

    if (!result.ok) {
      setFormError(result.error)
      return
    }
    notify(isRegister ? 'Welcome to Readora! Your account is ready.' : 'Welcome back!')
    navigate(from, { replace: true })
  }

  const useDemo = () => {
    setForm((f) => ({ ...f, email: 'demo@readora.com', password: 'readora123' }))
    setErrors({})
    setFormError('')
  }

  const field = (id, label, type, extra = {}) => (
    <div className={`field ${errors[id] ? 'has-error' : ''}`}>
      <label htmlFor={id}>{label}</label>
      <input
        id={id}
        type={type}
        value={form[id]}
        onChange={set(id)}
        aria-invalid={!!errors[id]}
        aria-describedby={errors[id] ? `${id}-error` : undefined}
        {...extra}
      />
      {errors[id] && (
        <p className="field__error" id={`${id}-error`}>
          {errors[id]}
        </p>
      )}
    </div>
  )

  return (
    <div className="auth">
      <aside className="auth__aside">
        <Logo light />
        <div>
          <p className="auth__quote">“A reader lives a thousand lives before he dies.”</p>
          <p className="auth__quote-by">George R. R. Martin</p>
        </div>
        <ul className="auth__points">
          <li>Order printed books and get them delivered</li>
          <li>Buy eBooks and read them online right away</li>
          <li>Save favorites and follow your orders</li>
        </ul>
      </aside>

      <section className="auth__main">
        <div className="auth__card">
          <h1>{isRegister ? 'Create your account' : 'Welcome back'}</h1>
          <p className="auth__sub">
            {isRegister ? 'Join Readora to shop for books and build your library.' : 'Log in to access your library.'}
          </p>

          {info && <p className="notice">{info}</p>}

          <form onSubmit={onSubmit} noValidate>
            {isRegister && field('name', 'Full name', 'text', { autoComplete: 'name' })}
            {field('email', 'Email', 'email', { autoComplete: 'email', placeholder: 'you@example.com' })}
            {field('password', 'Password', 'password', {
              autoComplete: isRegister ? 'new-password' : 'current-password',
            })}
            {isRegister && field('confirm', 'Confirm password', 'password', { autoComplete: 'new-password' })}

            {formError && (
              <p className="form-error" role="alert">
                {formError}
              </p>
            )}

            <button type="submit" className="btn btn--primary btn--block btn--lg">
              {isRegister ? 'Create account' : 'Log in'}
            </button>
          </form>

          {!isRegister && (
            <button type="button" className="demo" onClick={useDemo}>
              <strong>Try the demo account</strong>
              <span>demo@readora.com · readora123</span>
            </button>
          )}

          <p className="auth__switch">
            {isRegister ? (
              <>Already a member? <Link to="/login" state={location.state}>Log in</Link></>
            ) : (
              <>New to Readora? <Link to="/register" state={location.state}>Create an account</Link></>
            )}
          </p>
        </div>
      </section>
    </div>
  )
}
