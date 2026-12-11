export const STATUS_OPTIONS = [
  { value: 'applied', label: 'Postulado' },
  { value: 'in_review', label: 'En revisión' },
  { value: 'interview', label: 'Entrevista' },
  { value: 'offer', label: 'Oferta' },
  { value: 'accepted', label: 'Aceptado' },
  { value: 'rejected', label: 'Rechazado' },
  { value: 'withdrawn', label: 'Retirado' },
]

export const STATUS_LABELS = Object.fromEntries(
  STATUS_OPTIONS.map(({ value, label }) => [value, label]),
)

export const EMPTY_APPLICATION = {
  company: '',
  position: '',
  source_url: '',
  status: 'applied',
  applied_at: '',
  deadline_at: '',
  interview_at: '',
  interview_time: '',
  responded_at: '',
  notes: '',
}

export function applicationToForm(application) {
  return {
    company: application.company || '',
    position: application.position || '',
    source_url: application.source_url || '',
    status: application.status || 'applied',
    applied_at: application.applied_at || '',
    deadline_at: application.deadline_at || '',
    interview_at: application.interview_at || '',
    interview_time: application.interview_time || '',
    responded_at: application.responded_at || '',
    notes: application.notes || '',
  }
}

export function formToPayload(form) {
  return {
    company: form.company.trim(),
    position: form.position.trim(),
    source_url: form.source_url.trim() || null,
    status: form.status,
    applied_at: form.applied_at || null,
    deadline_at: form.deadline_at || null,
    interview_at: form.interview_at || null,
    interview_time: form.interview_time || null,
    responded_at: form.responded_at || null,
    notes: form.notes.trim() || null,
  }
}

export function formatDate(value) {
  if (!value) return null

  const date = new Date(value + 'T00:00:00')
  if (Number.isNaN(date.getTime())) return value

  return new Intl.DateTimeFormat('es-EC', { dateStyle: 'medium' }).format(date)
}

export function localDateKey(date = new Date()) {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return year + '-' + month + '-' + day
}
