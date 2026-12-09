export function getInitials(fullName = '') {
  return fullName
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0])
    .join('')
    .toUpperCase()
}

export function formatDate(value, options = {}) {
  if (!value) return '—'

  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return '—'

  return date.toLocaleDateString('uz-UZ', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    ...options,
  })
}

export function formatTime(value) {
  if (!value) return '—'

  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return '—'

  return date.toLocaleTimeString('uz-UZ', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  })
}

export function timeAgo(value) {
  if (!value) return '—'

  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return '—'

  const minutes = Math.max(
    0,
    Math.floor((Date.now() - date.getTime()) / 60000),
  )

  if (minutes < 1) return 'hozir'
  if (minutes < 60) return `${minutes} daq oldin`

  const hours = Math.floor(minutes / 60)
  if (hours < 24) return `${hours} soat oldin`

  return `${Math.floor(hours / 24)} kun oldin`
}

export function ratingLabel(rating) {
  if (rating == null) return 'Baholanmagan'
  if (rating >= 9) return "A'lo"
  if (rating >= 7) return 'Yaxshi'
  if (rating >= 4) return "O'rtacha"
  return 'Past'
}

export function ratingTone(rating) {
  if (rating == null) return 'bg-base-200 text-base-content/50'
  if (rating >= 9) return 'bg-success/10 text-success'
  if (rating >= 7) return 'bg-warning/15 text-warning'
  if (rating >= 4) return 'bg-info/10 text-info'
  return 'bg-error/10 text-error'
}
