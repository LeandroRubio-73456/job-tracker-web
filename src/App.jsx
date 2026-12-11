import { useCallback, useEffect, useMemo, useState } from 'react'
import { apiErrorMessage, apiRequest, validationErrors } from './api.js'
import { downloadInterviewCalendar } from './calendar.js'
import AuthScreen from './components/AuthScreen.jsx'
import ApplicationForm from './components/ApplicationForm.jsx'
import ApplicationRoute from './components/ApplicationRoute.jsx'
import Brand from './components/Brand.jsx'
import {
  EMPTY_APPLICATION,
  STATUS_LABELS,
  STATUS_OPTIONS,
  applicationToForm,
  formatDate,
  formToPayload,
  localDateKey,
} from './constants.js'

const TOKEN_KEY = 'job-tracker.token'
const CLOSED_STATUSES = new Set(['accepted', 'rejected', 'withdrawn'])

function statusLabel(status) {
  return STATUS_LABELS[status] || status
}

function renderDate(value) {
  return formatDate(value) || 'Sin fecha'
}

function findNextStep(applications) {
  const today = localDateKey()
  const candidates = []

  applications.forEach((application) => {
    if (application.status === 'interview' && application.interview_at >= today) {
      candidates.push({
        application,
        date: application.interview_at,
        time: application.interview_time,
        label: 'Entrevista programada',
        type: 'interview',
      })
    }

    if (!CLOSED_STATUSES.has(application.status) && application.deadline_at >= today) {
      candidates.push({
        application,
        date: application.deadline_at,
        time: '',
        label: 'Fecha límite de postulación',
        type: 'deadline',
      })
    }
  })

  candidates.sort((first, second) => {
    const dateOrder = first.date.localeCompare(second.date)
    if (dateOrder !== 0) return dateOrder
    if (first.type === second.type) return 0
    return first.type === 'interview' ? -1 : 1
  })

  return candidates[0] || null
}

export default function App() {
  const [token, setToken] = useState(() => localStorage.getItem(TOKEN_KEY) || '')
  const [user, setUser] = useState(null)
  const [applications, setApplications] = useState([])
  const [loading, setLoading] = useState(() => Boolean(token))
  const [formOpen, setFormOpen] = useState(false)
  const [editingId, setEditingId] = useState(null)
  const [form, setForm] = useState(EMPTY_APPLICATION)
  const [formErrors, setFormErrors] = useState({})
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('')

  const clearSession = useCallback(() => {
    localStorage.removeItem(TOKEN_KEY)
    setToken('')
    setUser(null)
    setApplications([])
    setLoading(false)
    setFormOpen(false)
    setEditingId(null)
    setForm(EMPTY_APPLICATION)
    setFormErrors({})
  }, [])

  const handleSessionExpired = useCallback(
    (requestError) => {
      if (requestError?.status === 401) {
        clearSession()
        setError('Tu sesión terminó. Inicia sesión nuevamente.')
        return true
      }
      return false
    },
    [clearSession],
  )

  const refreshApplications = useCallback(async () => {
    if (!token) return

    setLoading(true)
    setError('')

    try {
      const response = await apiRequest('/job-applications', { token })
      setApplications(response?.data || [])
    } catch (requestError) {
      if (!handleSessionExpired(requestError)) {
        setError(apiErrorMessage(requestError, 'No se pudieron cargar las postulaciones.'))
      }
    } finally {
      setLoading(false)
    }
  }, [handleSessionExpired, token])

  useEffect(() => {
    if (!token) return undefined

    let cancelled = false

    async function restoreSession() {
      try {
        const response = await apiRequest('/me', { token })
        if (!cancelled) setUser(response?.data || null)
      } catch (requestError) {
        if (!cancelled && !handleSessionExpired(requestError)) {
          setError(apiErrorMessage(requestError, 'No se pudo recuperar tu perfil.'))
        }
      }
    }

    void restoreSession()
    return () => {
      cancelled = true
    }
  }, [handleSessionExpired, token])

  useEffect(() => {
    if (!token) return undefined

    let cancelled = false

    async function loadApplications() {
      try {
        const response = await apiRequest('/job-applications', { token })
        if (!cancelled) setApplications(response?.data || [])
      } catch (requestError) {
        if (!cancelled && !handleSessionExpired(requestError)) {
          setError(apiErrorMessage(requestError, 'No se pudieron cargar las postulaciones.'))
        }
      } finally {
        if (!cancelled) setLoading(false)
      }
    }

    void loadApplications()
    return () => {
      cancelled = true
    }
  }, [handleSessionExpired, token])

  const filteredApplications = useMemo(() => {
    const query = search.trim().toLowerCase()

    return applications.filter((application) => {
      const matchesStatus = !statusFilter || application.status === statusFilter
      if (!matchesStatus) return false
      if (!query) return true

      return [application.company, application.position, application.notes, application.source_url]
        .filter(Boolean)
        .some((value) => String(value).toLowerCase().includes(query))
    })
  }, [applications, search, statusFilter])

  const journeyStages = useMemo(() => [
    { value: 'applied', label: 'Postuladas', number: '01' },
    { value: 'in_review', label: 'En revisión', number: '02' },
    { value: 'interview', label: 'Entrevistas', number: '03' },
    { value: 'offer', label: 'Ofertas', number: '04' },
  ].map((stage) => ({
    ...stage,
    count: applications.filter((application) => application.status === stage.value).length,
  })), [applications])

  const nextStep = useMemo(() => findNextStep(applications), [applications])

  function handleAuthenticated(response) {
    const nextToken = response?.token
    if (!nextToken) return

    localStorage.setItem(TOKEN_KEY, nextToken)
    setLoading(true)
    setToken(nextToken)
    setUser(response.data || null)
    setError('')
    setNotice('Bienvenido a Rumbo.')
  }

  async function handleLogout() {
    try {
      if (token) await apiRequest('/logout', { method: 'POST', token })
    } catch {
      // Se cierra la sesión local aunque el servidor no responda.
    } finally {
      clearSession()
      setError('')
      setNotice('')
    }
  }

  function updateForm(field, value) {
    setForm((current) => ({ ...current, [field]: value }))
  }

  function openCreateForm() {
    setEditingId(null)
    setForm(EMPTY_APPLICATION)
    setFormErrors({})
    setError('')
    setNotice('')
    setFormOpen(true)
  }

  function openEditForm(application) {
    setEditingId(application.id)
    setForm(applicationToForm(application))
    setFormErrors({})
    setError('')
    setNotice('')
    setFormOpen(true)
  }

  function cancelForm() {
    setFormOpen(false)
    setEditingId(null)
    setForm(EMPTY_APPLICATION)
    setFormErrors({})
  }

  async function handleSaveApplication(event) {
    event.preventDefault()
    setSubmitting(true)
    setError('')
    setNotice('')
    setFormErrors({})

    try {
      if (editingId) {
        await apiRequest('/job-applications/' + editingId, {
          method: 'PATCH',
          body: formToPayload(form),
          token,
        })
        setNotice('Oportunidad actualizada.')
      } else {
        await apiRequest('/job-applications', {
          method: 'POST',
          body: formToPayload(form),
          token,
        })
        setNotice('Oportunidad guardada en tu bitácora.')
      }

      await refreshApplications()
      cancelForm()
    } catch (requestError) {
      if (!handleSessionExpired(requestError)) {
        setError(apiErrorMessage(requestError, 'No se pudo guardar la oportunidad.'))
        setFormErrors(validationErrors(requestError))
      }
    } finally {
      setSubmitting(false)
    }
  }

  function handleCalendarDownload(application) {
    downloadInterviewCalendar(application)
    setNotice('Descarga el archivo y ábrelo para guardarlo en tu calendario con un aviso.')
    setError('')
  }

  async function handleDelete(application) {
    const confirmed = window.confirm('¿Quieres eliminar la postulación de ' + application.company + '?')
    if (!confirmed) return

    setError('')
    setNotice('')

    try {
      await apiRequest('/job-applications/' + application.id, { method: 'DELETE', token })
      if (editingId === application.id) cancelForm()
      await refreshApplications()
      setNotice('Oportunidad eliminada.')
    } catch (requestError) {
      if (!handleSessionExpired(requestError)) {
        setError(apiErrorMessage(requestError, 'No se pudo eliminar la oportunidad.'))
      }
    }
  }

  if (!token) return <AuthScreen onAuthenticated={handleAuthenticated} />

  return (
    <div className="app-shell">
      <a className="skip-link" href="#main">Saltar al contenido</a>
      <header className="app-header">
        <div className="header-inner">
          <Brand />
          <div className="header-actions">
            <span className="user-greeting">Hola, <strong>{user?.name || 'qué bueno verte'}</strong></span>
            <button className="button button-quiet" type="button" onClick={handleLogout}>Cerrar sesión</button>
          </div>
        </div>
      </header>

      <main id="main" className="app-main">
        <section className="page-intro" aria-labelledby="page-title">
          <div>
            <p className="eyebrow">Tu bitácora profesional</p>
            <h1 id="page-title">Cada paso cuenta.</h1>
            <p>Un lugar tranquilo para seguir cada oportunidad laboral.</p>
          </div>
          <button className="button button-primary" type="button" onClick={formOpen ? cancelForm : openCreateForm}>
            <span aria-hidden="true">＋</span>{formOpen ? 'Cerrar formulario' : 'Registrar oportunidad'}
          </button>
        </section>

        <div className="messages" aria-live="polite" aria-atomic="true">
          {notice ? <p className="notice" role="status">{notice}</p> : null}
          {error ? <p className="form-error" role="alert">{error}</p> : null}
        </div>

        <section className="journey" aria-labelledby="journey-title">
          <div className="journey-heading">
            <div>
              <p className="eyebrow">El mapa de tu búsqueda</p>
              <h2 id="journey-title">Cada oportunidad avanza a su ritmo.</h2>
            </div>
            <button
              className="journey-reset"
              type="button"
              onClick={() => setStatusFilter('')}
              aria-pressed={!statusFilter}
              aria-label={'Ver todas las oportunidades (' + applications.length + ')'}
            >
              {applications.length} {applications.length === 1 ? 'oportunidad' : 'oportunidades'}
              <span aria-hidden="true"> · Ver todas</span>
            </button>
          </div>
          <nav className="journey-stages" aria-label="Filtrar oportunidades por etapa">
            {journeyStages.map((stage, index) => (
              <button
                className={'journey-stage' + (statusFilter === stage.value ? ' is-current' : '')}
                type="button"
                key={stage.value}
                aria-pressed={statusFilter === stage.value}
                onClick={() => setStatusFilter(statusFilter === stage.value ? '' : stage.value)}
              >
                <span className="journey-stage-top">
                  <span className="journey-node" aria-hidden="true">{stage.number}</span>
                  {index < journeyStages.length - 1 ? <span className="journey-connector" aria-hidden="true" /> : null}
                  <strong className="journey-count">{stage.count}</strong>
                </span>
                <span className="journey-label">{stage.label}</span>
              </button>
            ))}
          </nav>
          <p className="journey-hint">Selecciona una etapa para ver solo esas oportunidades.</p>
        </section>

        <section className="next-step" aria-labelledby="next-step-title">
          <div className="next-step-copy">
            <p className="eyebrow eyebrow-light">Lo que viene</p>
            {nextStep ? (
              <>
                <h2 id="next-step-title">{nextStep.label}</h2>
                <p><strong>{nextStep.application.position}</strong> en {nextStep.application.company}</p>
                <p className="next-step-date">
                  {renderDate(nextStep.date)}
                  {nextStep.time ? ' · ' + nextStep.time : ''}
                </p>
              </>
            ) : (
              <>
                <h2 id="next-step-title">Tu siguiente paso empieza cuando tú quieras.</h2>
                <p>Registra una entrevista o fecha límite y la destacaremos aquí.</p>
              </>
            )}
          </div>
          {nextStep ? (
            <button className="button button-on-dark" type="button" onClick={() => openEditForm(nextStep.application)}>
              Revisar oportunidad
            </button>
          ) : null}
          <div className="next-step-compass" aria-hidden="true">
            <svg viewBox="0 0 120 120" focusable="false">
              <circle cx="60" cy="60" r="47" />
              <circle cx="60" cy="60" r="34" />
              <path d="M60 18v84M18 60h84M60 36l13 37-13-9-13 9z" />
              <circle className="compass-center" cx="60" cy="60" r="3" />
            </svg>
            <span>N</span>
          </div>
        </section>

        {formOpen ? (
          <ApplicationForm
            form={form}
            errors={formErrors}
            editing={Boolean(editingId)}
            submitting={submitting}
            onChange={updateForm}
            onSubmit={handleSaveApplication}
            onCancel={cancelForm}
          />
        ) : null}

        <section className="panel applications-panel" aria-labelledby="applications-title" aria-busy={loading}>
          <div className="section-heading">
            <div>
              <p className="eyebrow">Tu recorrido</p>
              <h2 id="applications-title">Oportunidades guardadas</h2>
            </div>
            <p className="result-count" aria-live="polite">
              {loading ? 'Actualizando…' : filteredApplications.length + ' de ' + applications.length}
            </p>
          </div>

          <div className="filters">
            <div className="field search-field">
              <label htmlFor="search">Buscar en tu bitácora</label>
              <input
                id="search"
                type="search"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Empresa, puesto o nota"
              />
            </div>
            <div className="field">
              <label htmlFor="status-filter">Estado</label>
              <select id="status-filter" value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)}>
                <option value="">Todos los estados</option>
                {STATUS_OPTIONS.map((option) => (
                  <option key={option.value} value={option.value}>{option.label}</option>
                ))}
              </select>
            </div>
          </div>

          {loading && applications.length === 0 ? (
            <p className="empty-state" role="status">Cargando tu bitácora…</p>
          ) : null}
          {!loading && applications.length === 0 ? (
            <div className="empty-state">
              <span className="empty-mark" aria-hidden="true">↗</span>
              <h3>Aquí empieza tu recorrido</h3>
              <p>Guarda tu primera oportunidad y vuelve cuando tengas novedades.</p>
              <button className="button button-primary" type="button" onClick={openCreateForm}>Registrar primera oportunidad</button>
            </div>
          ) : null}
          {!loading && applications.length > 0 && filteredApplications.length === 0 ? (
            <div className="empty-state">
              <h3>No encontramos coincidencias</h3>
              <p>Prueba con otra búsqueda o cambia el estado seleccionado.</p>
            </div>
          ) : null}

          <ul className="application-list">
            {filteredApplications.map((application) => (
              <li key={application.id}>
                <article className={"application-card application-card-" + application.status}>
                  <div className="application-heading">
                    <div className="application-title">
                      <p className="application-company">{application.company}</p>
                      <h3>{application.position}</h3>
                    </div>
                    <span className={'status status-' + application.status}>
                      <span className="status-dot" aria-hidden="true" />
                      {statusLabel(application.status)}
                    </span>
                  </div>

                  <ApplicationRoute status={application.status} />

                  <dl className="application-details">
                    <div><dt>Postulación</dt><dd>{renderDate(application.applied_at)}</dd></div>
                    <div><dt>Fecha límite</dt><dd>{renderDate(application.deadline_at)}</dd></div>
                    <div>
                      <dt>Entrevista</dt>
                      <dd>{renderDate(application.interview_at)}{application.interview_time ? ' · ' + application.interview_time : ''}</dd>
                    </div>
                    <div><dt>Respuesta</dt><dd>{renderDate(application.responded_at)}</dd></div>
                  </dl>

                  {application.notes ? <p className="application-notes">{application.notes}</p> : null}

                  <div className="application-footer">
                    {application.source_url ? (
                      <a className="source-link" href={application.source_url} target="_blank" rel="noopener noreferrer">
                        Ver oferta<span aria-hidden="true"> ↗</span>
                        <span className="visually-hidden"> de {application.position} en {application.company} (se abre en otra pestaña)</span>
                      </a>
                    ) : <span className="source-placeholder">Oferta sin enlace</span>}
                    <div className="card-actions">
                      {application.status === 'interview' && application.interview_at ? (
                        <button
                          className="button button-calendar"
                          type="button"
                          onClick={() => handleCalendarDownload(application)}
                        >
                          Descargar recordatorio
                          <span className="visually-hidden">: entrevista para {application.position} en {application.company}</span>
                        </button>
                      ) : null}
                      <button
                        className="button button-secondary"
                        type="button"
                        onClick={() => openEditForm(application)}
                        aria-label={'Editar oportunidad: ' + application.position + ' en ' + application.company}
                      >Editar</button>
                      <button
                        className="button button-danger"
                        type="button"
                        onClick={() => handleDelete(application)}
                        aria-label={'Eliminar oportunidad: ' + application.position + ' en ' + application.company}
                      >Eliminar</button>
                    </div>
                  </div>
                </article>
              </li>
            ))}
          </ul>
        </section>
      </main>

      <footer className="app-footer">
        <Brand compact />
        <p>Avanza a tu ritmo. Cada paso cuenta.</p>
      </footer>
    </div>
  )
}
