import { useEffect, useRef } from 'react'
import { STATUS_OPTIONS } from '../constants.js'
import { firstValidationError } from '../api.js'

function renderError(errors, field, id) {
  const value = firstValidationError(errors, field)
  if (!value) return null

  return <p className="field-error" id={id}>{value}</p>
}

export default function ApplicationForm({
  form,
  onChange,
  onSubmit,
  onCancel,
  editing,
  submitting,
  errors = {},
}) {
  const firstField = useRef(null)
  const panel = useRef(null)

  useEffect(() => {
    const frame = window.requestAnimationFrame(() => {
      const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
      panel.current?.scrollIntoView({ behavior: reducedMotion ? 'instant' : 'smooth', block: 'start' })
      firstField.current?.focus({ preventScroll: true })
    })

    return () => window.cancelAnimationFrame(frame)
  }, [])

  const fieldProps = (field) => {
    const id = 'application-' + field
    const errorId = id + '-error'
    const error = firstValidationError(errors, field)

    return {
      id,
      name: field,
      value: form[field],
      onChange: (event) => onChange(field, event.target.value),
      'aria-invalid': Boolean(error),
      'aria-describedby': error ? errorId : undefined,
    }
  }

  return (
    <section ref={panel} className="panel form-panel" aria-labelledby="application-form-title">
      <div className="section-heading">
        <div>
          <p className="eyebrow">En tu bitácora</p>
          <h2 id="application-form-title">{editing ? 'Actualiza la oportunidad' : 'Registra una oportunidad'}</h2>
          <p className="muted">Empieza con lo esencial; puedes completar las fechas después.</p>
        </div>
      </div>

      <form onSubmit={onSubmit} noValidate className="application-form">
        <fieldset className="form-section">
          <legend>La oportunidad</legend>
          <div className="field-row">
            <div className="field">
              <label htmlFor="application-company">Empresa <span aria-hidden="true">*</span></label>
              <input {...fieldProps('company')} ref={firstField} type="text" maxLength={255} autoComplete="organization" required />
              {renderError(errors, 'company', 'application-company-error')}
            </div>

            <div className="field">
              <label htmlFor="application-position">Puesto <span aria-hidden="true">*</span></label>
              <input {...fieldProps('position')} type="text" maxLength={255} autoComplete="organization-title" required />
              {renderError(errors, 'position', 'application-position-error')}
            </div>
          </div>

          <div className="field">
            <label htmlFor="application-source_url">Enlace de la oferta</label>
            <input {...fieldProps('source_url')} type="url" maxLength={2048} inputMode="url" placeholder="https://..." />
            <p className="field-hint">Guarda el enlace para volver a consultar los requisitos.</p>
            {renderError(errors, 'source_url', 'application-source_url-error')}
          </div>
        </fieldset>

        <fieldset className="form-section">
          <legend>Estado y fechas</legend>
          <div className="field-row field-row-three">
            <div className="field">
              <label htmlFor="application-status">Estado</label>
              <select {...fieldProps('status')}>
                {STATUS_OPTIONS.map((option) => (
                  <option key={option.value} value={option.value}>{option.label}</option>
                ))}
              </select>
              {renderError(errors, 'status', 'application-status-error')}
            </div>

            <div className="field">
              <label htmlFor="application-applied_at">Fecha de postulación</label>
              <input {...fieldProps('applied_at')} type="date" />
              {renderError(errors, 'applied_at', 'application-applied_at-error')}
            </div>

            <div className="field">
              <label htmlFor="application-deadline_at">Fecha límite</label>
              <input {...fieldProps('deadline_at')} type="date" />
              {renderError(errors, 'deadline_at', 'application-deadline_at-error')}
            </div>
          </div>

          <div className="field-row field-row-three">
            <div className="field">
              <label htmlFor="application-interview_at">Fecha de entrevista</label>
              <input {...fieldProps('interview_at')} type="date" />
              {renderError(errors, 'interview_at', 'application-interview_at-error')}
            </div>

            <div className="field">
              <label htmlFor="application-interview_time">Hora de entrevista</label>
              <input {...fieldProps('interview_time')} type="time" />
              {renderError(errors, 'interview_time', 'application-interview_time-error')}
            </div>

            <div className="field">
              <label htmlFor="application-responded_at">Fecha de respuesta</label>
              <input {...fieldProps('responded_at')} type="date" />
              {renderError(errors, 'responded_at', 'application-responded_at-error')}
            </div>
          </div>
        </fieldset>

        <div className="field">
          <label htmlFor="application-notes">Notas personales</label>
          <textarea {...fieldProps('notes')} rows={4} maxLength={10000} placeholder="Personas de contacto, preparación, preguntas para la entrevista…" />
          {renderError(errors, 'notes', 'application-notes-error')}
        </div>

        <div className="form-actions">
          {editing ? (
            <button className="button button-secondary" type="button" onClick={onCancel} disabled={submitting}>
              Cancelar
            </button>
          ) : null}
          <button className="button button-primary" type="submit" disabled={submitting} aria-busy={submitting}>
            {submitting ? 'Guardando…' : editing ? 'Guardar cambios' : 'Guardar oportunidad'}
          </button>
        </div>
      </form>
    </section>
  )
}
