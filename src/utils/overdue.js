// One rule for "this order is late", used by the card badge and the alert chimes.
//
// With a deadline (`dueAt`, set by the Cashier from the cook's queue) an open order is late
// once the deadline has passed. Orders without one (old data) fall back to fixed limits.

const FALLBACK_NEW_MINUTES = 10
const FALLBACK_COOKING_MINUTES = 12

function minutesSince(isoString) {
  if (!isoString) return 0
  const ms = Date.now() - new Date(isoString).getTime()
  if (!Number.isFinite(ms) || ms < 0) return 0
  return ms / 60000
}

// Returns { minutes, limit } for a late open order, or null.
// `minutes` = how long it is late (with `dueAt`) or how long it has waited (fallback);
// `limit` = the minutes promised (`dueAt` - createdAt) or the fallback limit.
export function getOverdue(order) {
  if (order.status !== 'new' && order.status !== 'cooking') return null

  if (order.dueAt) {
    const late = minutesSince(order.dueAt)
    if (late <= 0) return null
    const promised = (new Date(order.dueAt) - new Date(order.createdAt)) / 60000
    return { minutes: late, limit: Number.isFinite(promised) ? Math.round(promised) : 0, byDeadline: true }
  }

  if (order.status === 'new') {
    const waited = minutesSince(order.createdAt)
    return waited >= FALLBACK_NEW_MINUTES ? { minutes: waited, limit: FALLBACK_NEW_MINUTES, byDeadline: false } : null
  }
  const cooking = minutesSince(order.startedAt || order.createdAt)
  return cooking >= FALLBACK_COOKING_MINUTES ? { minutes: cooking, limit: FALLBACK_COOKING_MINUTES, byDeadline: false } : null
}
