const ROUTE_STEPS = [
  { status: 'applied', label: 'Postulada' },
  { status: 'in_review', label: 'En revisión' },
  { status: 'interview', label: 'Entrevista' },
  { status: 'offer', label: 'Oferta' },
]

export default function ApplicationRoute({ status }) {
  const closed = status === 'rejected' || status === 'withdrawn'
  const stageIndex = status === 'accepted'
    ? 3
    : ROUTE_STEPS.findIndex((step) => step.status === status)
  const currentLabel = closed
    ? 'Proceso cerrado'
    : status === 'accepted'
      ? 'Oferta aceptada'
      : ROUTE_STEPS[stageIndex]?.label || 'Etapa sin definir'

  return (
    <section className={'application-route' + (closed ? ' is-closed' : '')} aria-label={'Ruta: ' + currentLabel}>
      <div className="route-caption">
        <span>Ruta de postulación</span>
        <strong>{currentLabel}</strong>
      </div>
      <ol className="route-steps">
        {ROUTE_STEPS.map((step, index) => {
          const complete = !closed && index < stageIndex
          const current = !closed && index === stageIndex
          const className = [
            'route-step',
            complete ? 'is-complete' : '',
            current ? 'is-current' : '',
          ].filter(Boolean).join(' ')

          return (
            <li
              className={className}
              key={step.status}
              aria-current={current ? 'step' : undefined}
            >
              <span className="route-marker" aria-hidden="true">{String(index + 1).padStart(2, '0')}</span>
              <span className="route-step-label">{step.label}</span>
            </li>
          )
        })}
      </ol>
    </section>
  )
}
