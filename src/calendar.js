function escapeCalendarText(value) {
  return String(value || '')
    .replace(/\\/g, '\\\\')
    .replace(/;/g, '\\;')
    .replace(/,/g, '\\,')
    .replace(/\r?\n/g, '\\n')
}

function compactDate(value) {
  return String(value).replaceAll('-', '')
}

function dateAndTimeAfter(date, time, minutesToAdd) {
  const [year, month, day] = date.split('-').map(Number)
  const [hours, minutes] = time.split(':').map(Number)
  const result = new Date(Date.UTC(year, month - 1, day, hours, minutes + minutesToAdd))

  return {
    date: result.toISOString().slice(0, 10),
    time: result.toISOString().slice(11, 16),
  }
}

function nextDate(value) {
  return dateAndTimeAfter(value, '00:00', 24 * 60).date
}

function utcDateTime(date, time) {
  return new Date(date + 'T' + time + ':00-05:00')
    .toISOString()
    .replace(/[-:]/g, '')
    .replace(/\.\d{3}/, '')
}

export function downloadInterviewCalendar(application) {
  if (!application.interview_at) return

  const timed = Boolean(application.interview_time)
  const end = timed
    ? dateAndTimeAfter(application.interview_at, application.interview_time, 45)
    : { date: nextDate(application.interview_at), time: '' }
  const startLine = timed
    ? 'DTSTART:' + utcDateTime(application.interview_at, application.interview_time)
    : 'DTSTART;VALUE=DATE:' + compactDate(application.interview_at)
  const endLine = timed
    ? 'DTEND:' + utcDateTime(end.date, end.time)
    : 'DTEND;VALUE=DATE:' + compactDate(end.date)
  const alarm = timed ? '-PT30M' : '-P1D'
  const description = [
    'Empresa: ' + application.company,
    'Puesto: ' + application.position,
    'Registrado en Rumbo.',
  ].join('\n')
  const event = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Rumbo//Job Tracker//ES',
    'CALSCALE:GREGORIAN',
    'BEGIN:VEVENT',
    'UID:rumbo-interview-' + application.id + '@job-tracker.local',
    'DTSTAMP:' + new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, ''),
    startLine,
    endLine,
    'SUMMARY:' + escapeCalendarText('Entrevista: ' + application.position + ' · ' + application.company),
    'DESCRIPTION:' + escapeCalendarText(description),
    'BEGIN:VALARM',
    'TRIGGER:' + alarm,
    'ACTION:DISPLAY',
    'DESCRIPTION:' + escapeCalendarText('Entrevista: ' + application.company),
    'END:VALARM',
    'END:VEVENT',
    'END:VCALENDAR',
    '',
  ].join('\r\n')

  const file = new Blob([event], { type: 'text/calendar;charset=utf-8' })
  const url = URL.createObjectURL(file)
  const link = document.createElement('a')
  link.href = url
  link.download = 'entrevista-rumbo-' + application.id + '.ics'
  document.body.append(link)
  link.click()
  link.remove()
  window.setTimeout(() => URL.revokeObjectURL(url), 1000)
}
