// Work schedule (same rule as the Owner panel): "2/2" = two days on, two days off
// counted from `shiftStartDate`; anything else = every day except Sunday.

const DAY = 24 * 60 * 60 * 1000

function pad(value) {
  return String(value).padStart(2, '0')
}

export function dateKey(date = new Date()) {
  const value = new Date(date)
  return `${value.getFullYear()}-${pad(value.getMonth() + 1)}-${pad(value.getDate())}`
}

function dayNumber(key) {
  const [year, month, day] = key.split('-').map(Number)
  return Math.round(Date.UTC(year, month - 1, day) / DAY)
}

export function isScheduledOn(worker, key) {
  if (worker?.schedule === '2/2' && worker.shiftStartDate) {
    const offset = dayNumber(key) - dayNumber(worker.shiftStartDate)
    return ((offset % 4) + 4) % 4 < 2
  }
  const [year, month, day] = key.split('-').map(Number)
  return new Date(Date.UTC(year, month - 1, day)).getUTCDay() !== 0
}
