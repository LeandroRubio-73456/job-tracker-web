import { useState } from 'react'
import { apiErrorMessage, apiRequest, firstValidationError, validationErrors } from '../api.js'
import Brand from './Brand.jsx'

function errorFor(errors, field) {
  return firstValidationError(errors, field)
}

export default function AuthScreen({ onAuthenticated }) {
  const [mode, setMode] = useState('login')
  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    password_confirmation: '',
  })
  const [errors, setErrors] = useState({})
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const registering = mode === 'register'

  function updateField(field, value) {
    setForm((current) => ({ ...current, [field]: value }))
  }

  function switchMode(nextMode) {
    setMode(nextMode)
    setErrors({})
    setError('')
    setForm({ name: '', email: '', password: '', password_confirmation: '' })
  }

  async function submit(event) {
    event.preventDefault()
    setSubmitting(true)
    setError('')
    setErrors({})

    const payload = registering
      ? form
      : { email: form.email, password: form.password }

    try {
      const response = await apiRequest(registering ? '/register' : '/login', {
        method: 'POST',
        body: payload,
      })

      onAuthenticated(response)
    } catch (requestError) {
      setError(apiErrorMessage(requestError, 'No se pudo iniciar sesión.'))
      setErrors(validationErrors(requestError))
    } finally {
      setSubmitting(false)
    }
  }

  const fieldError = (field) => errorFor(errors, field)
  const fieldErrorId = (field) => field + '-error'

  return (
    <main className="auth-page">
      <a className="skip-link" href="#auth-form">Saltar al formulario</a>
      <div className="auth-layout">
        <aside className="auth-story" aria-labelledby="story-title">
          <Brand />
          <div className="story-content">
            <p className="eyebrow eyebrow-light">Un paso a la vez</p>
            <h1 id="story-title">Tu búsqueda merece tener rumbo.</h1>
            <p className="story-description">
              Guarda cada oportunidad, recuerda tus fechas y llega con más calma a la próxima entrevista.
            </p>
            <ol className="story-steps">
              <li><span>01</span><div><strong>Registra</strong><small>Anota la oportunidad y su fuente.</small></div></li>
              <li><span>02</span><div><strong>Da seguimiento</strong><small>Actualiza el estado y tus próximos pasos.</small></div></li>
              <li><span>03</span><div><strong>Prepárate</strong><small>Ten tus fechas y notas a la mano.</small></div></li>
            </ol>
          </div>
          <div className="story-note">
            <span className="story-note-mark" aria-hidden="true">↗</span>
            <p>Una búsqueda organizada también es progreso.</p>
          </div>
          <svg className="story-orbit" viewBox="0 0 360 360" aria-hidden="true" focusable="false">
            <circle cx="180" cy="180" r="116" />
            <circle cx="180" cy="180" r="78" />
            <path d="M83 244c40-56 62-89 95-89 28 0 46 24 98-35" />
            <circle className="orbit-node orbit-node-one" cx="83" cy="244" r="9" />
            <circle className="orbit-node orbit-node-two" cx="178" cy="155" r="9" />
            <circle className="orbit-node orbit-node-three" cx="276" cy="120" r="9" />
          </svg>
        </aside>

        <section className="auth-card" aria-labelledby="auth-title">
          <div className="auth-mobile-brand"><Brand /></div>
          <div className="auth-heading">
            <p className="eyebrow">{registering ? 'Empieza por aquí' : 'Qué bueno tenerte de vuelta'}</p>
            <h2 id="auth-title">{registering ? 'Crea tu cuenta' : 'Inicia sesión'}</h2>
            <p>
              {registering
                ? 'Tu proceso laboral, ordenado en un solo lugar.'
                : 'Retoma el seguimiento de tus oportunidades.'}
            </p>
          </div>

          <form id="auth-form" className="auth-form" onSubmit={submit} noValidate>
            {registering && (
              <div className="field">
                <label htmlFor="name">Nombre</label>
                <input
                  id="name"
                  name="name"
                  value={form.name}
                  onChange={(event) => updateField('name', event.target.value)}
                  autoComplete="name"
                  maxLength={255}
                  required
                  aria-invalid={Boolean(fieldError('name'))}
                  aria-describedby={fieldError('name') ? fieldErrorId('name') : undefined}
                />
                {fieldError('name') && <p className="field-error" id={fieldErrorId('name')}>{fieldError('name')}</p>}
              </div>
            )}

            <div className="field">
              <label htmlFor="email">Correo electrónico</label>
              <input
                id="email"
                name="email"
                type="email"
                value={form.email}
                onChange={(event) => updateField('email', event.target.value)}
                autoComplete="email"
                maxLength={255}
                required
                aria-invalid={Boolean(fieldError('email'))}
                aria-describedby={fieldError('email') ? fieldErrorId('email') : undefined}
              />
              {fieldError('email') && <p className="field-error" id={fieldErrorId('email')}>{fieldError('email')}</p>}
            </div>

            <div className="field">
              <label htmlFor="password">Contraseña</label>
              <input
                id="password"
                name="password"
                type="password"
                value={form.password}
                onChange={(event) => updateField('password', event.target.value)}
                autoComplete={registering ? 'new-password' : 'current-password'}
                minLength={registering ? 8 : undefined}
                maxLength={255}
                required
                aria-invalid={Boolean(fieldError('password'))}
                aria-describedby={fieldError('password') ? fieldErrorId('password') : registering ? 'password-hint' : undefined}
              />
              {fieldError('password') && <p className="field-error" id={fieldErrorId('password')}>{fieldError('password')}</p>}
              {registering && <p className="field-hint" id="password-hint">Usa al menos 8 caracteres.</p>}
            </div>

            {registering && (
              <div className="field">
                <label htmlFor="password_confirmation">Confirma tu contraseña</label>
                <input
                  id="password_confirmation"
                  name="password_confirmation"
                  type="password"
                  value={form.password_confirmation}
                  onChange={(event) => updateField('password_confirmation', event.target.value)}
                  autoComplete="new-password"
                  minLength={8}
                  maxLength={255}
                  required
                  aria-invalid={Boolean(fieldError('password_confirmation'))}
                  aria-describedby={fieldError('password_confirmation') ? fieldErrorId('password_confirmation') : undefined}
                />
                {fieldError('password_confirmation') && (
                  <p className="field-error" id={fieldErrorId('password_confirmation')}>{fieldError('password_confirmation')}</p>
                )}
              </div>
            )}

            {error && <p className="form-error" role="alert">{error}</p>}

            <button className="button button-primary button-block" type="submit" disabled={submitting} aria-busy={submitting}>
              {submitting ? 'Espera un momento…' : registering ? 'Crear cuenta' : 'Iniciar sesión'}
            </button>
          </form>

          <p className="auth-switch">
            {registering ? '¿Ya tienes cuenta?' : '¿Aún no tienes cuenta?'}{' '}
            <button type="button" className="text-button" onClick={() => switchMode(registering ? 'login' : 'register')}>
              {registering ? 'Inicia sesión' : 'Crea una cuenta'}
            </button>
          </p>
          <p className="auth-privacy">Tus postulaciones son privadas y solo tú puedes verlas.</p>
        </section>
      </div>
    </main>
  )
}
