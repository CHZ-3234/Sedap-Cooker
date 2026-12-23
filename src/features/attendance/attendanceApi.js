import api from '@/api/client'
import { dateKey } from '@/utils/schedule'

async function findToday(workerId) {
  const { data } = await api.get('/attendance', {
    params: { workerId, date: dateKey(new Date()) },
  })
  return Array.isArray(data) && data.length > 0 ? data[0] : null
}

// "Start work" after a face match. The first start of the day creates the record;
// starting again the same day (after logging out) keeps the first arrival time
// and only reopens the record.
export async function startAttendance(worker) {
  const existing = await findToday(worker.id)
  if (existing) {
    if (existing.leftAt == null) return existing
    const { data } = await api.patch(`/attendance/${existing.id}`, { leftAt: null, method: 'face' })
    return data
  }

  const { data } = await api.post('/attendance', {
    workerId: worker.id,
    branchId: worker.branchId,
    date: dateKey(new Date()),
    arrivedAt: new Date().toISOString(),
    leftAt: null,
    method: 'face',
    checks: [],
    lockedAt: null,
  })
  return data
}

// Presence checks (`{ at, ok, reason }`) and the lock time are stored on today's record.
export async function saveChecks(attendanceId, patch) {
  const { data } = await api.patch(`/attendance/${attendanceId}`, patch)
  return data
}

// Logging out stamps the departure time on today's record (if there is one).
export async function recordLeave(workerId) {
  const record = await findToday(workerId)
  if (!record) return null

  const { data } = await api.patch(`/attendance/${record.id}`, {
    leftAt: new Date().toISOString(),
  })
  return data
}
