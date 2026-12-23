import { FiCheck, FiClock, FiPlay, FiAlertCircle } from 'react-icons/fi'
import { orderTypeLabels } from '@/data/orders'
import { timeAgo } from '@/utils/formatters'

const statusMeta = {
  new: { label: 'Yangi', className: 'bg-info/10 text-info' },
  cooking: {
    label: 'Tayyorlanmoqda',
    className: 'bg-warning/15 text-warning',
  },
  ready: { label: 'Tayyor', className: 'bg-success/10 text-success' },
}

const OVERDUE_NEW_MINUTES = 10
const OVERDUE_COOKING_MINUTES = 12

function minutesSince(isoString) {
  if (!isoString) return 0
  const ms = Date.now() - new Date(isoString).getTime()
  if (!Number.isFinite(ms) || ms < 0) return 0
  return ms / 60000
}

function getOverdue(order) {
  if (order.status === 'new') {
    const mins = minutesSince(order.createdAt)
    if (mins >= OVERDUE_NEW_MINUTES) {
      return { minutes: Math.floor(mins), limit: OVERDUE_NEW_MINUTES }
    }
  }
  if (order.status === 'cooking') {
    const mins = minutesSince(order.startedAt || order.createdAt)
    if (mins >= OVERDUE_COOKING_MINUTES) {
      return { minutes: Math.floor(mins), limit: OVERDUE_COOKING_MINUTES }
    }
  }
  return null
}

function orderTypeText(order) {
  if (order.type === 'dine-in') return `Stol ${order.table}`
  return orderTypeLabels[order.type] || order.type
}

export default function OrderCard({ order, onStart, onReady }) {
  const status = statusMeta[order.status] || statusMeta.new
  const overdue = getOverdue(order)

  return (
    <article className={`surface flex flex-col overflow-hidden ${overdue ? 'ring-2 ring-error/40' : ''}`}>
      <div className="flex items-start justify-between gap-3 border-b border-base-300/70 p-4">
        <div className="flex min-w-0 items-center gap-3">
          <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-primary/10 text-xs font-extrabold text-primary">
            #{order.id}
          </span>
          <div className="min-w-0">
            <p className="truncate text-sm font-extrabold">
              {orderTypeText(order)}
            </p>
            <p className="mt-0.5 truncate text-[11px] font-semibold text-base-content/45">
              {order.customer ? `${order.customer} · ` : ''}
              Buyurtma #{order.id}
            </p>
          </div>
        </div>

        <div className="shrink-0 text-right">
          <span
            className={`inline-flex rounded-full px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-wider ${status.className}`}
          >
            {status.label}
          </span>
          <p className="mt-1.5 inline-flex items-center gap-1 text-[10px] font-semibold text-base-content/40">
            <FiClock className="size-3" />
            {timeAgo(order.createdAt)}
          </p>
          {overdue && (
            <p className="mt-1 inline-flex items-center gap-1 rounded-full bg-error/10 px-2 py-0.5 text-[10px] font-extrabold text-error">
              <FiAlertCircle className="size-3" />
              Kechikmoqda · {overdue.minutes} daq
            </p>
          )}
        </div>
      </div>

      <div className="flex-1 space-y-2 p-4">
        {order.items.map((item) => (
          <div
            key={`${order.id}-${item.name}`}
            className="rounded-field bg-base-200/60 px-3 py-2"
          >
            <div className="flex items-center gap-2.5">
              <span className="text-xl">{item.emoji}</span>
              <span className="flex-1 text-sm font-semibold">{item.name}</span>
              <span className="rounded-full bg-base-100 px-2 py-0.5 text-[10px] font-extrabold text-base-content/60">
                ×{item.quantity}
              </span>
            </div>
            {item.removedIngredients?.length > 0 && (
              <p className="mt-1 text-[11px] font-semibold text-error">
                Olib tashlash: {item.removedIngredients.join(', ')}
              </p>
            )}
            {item.note && (
              <p className="mt-1 text-[11px] font-semibold text-base-content/55">
                Izoh: {item.note}
              </p>
            )}
          </div>
        ))}
      </div>

      {order.note && (
        <div className="mx-4 mb-4 flex items-start gap-2 rounded-field bg-warning/10 px-3 py-2 text-xs font-semibold text-warning">
          <FiAlertCircle className="mt-0.5 size-3.5 shrink-0" />
          <span>{order.note}</span>
        </div>
      )}

      <div className="border-t border-base-300/70 p-3">
        {order.status === 'new' && (
          <button
            type="button"
            onClick={() => onStart(order.id)}
            className="btn btn-primary btn-sm w-full gap-2"
          >
            <FiPlay className="size-4" />
            Tayyorlashni boshlash
          </button>
        )}

        {order.status === 'cooking' && (
          <button
            type="button"
            onClick={() => onReady(order.id)}
            className="btn btn-success btn-sm w-full gap-2"
          >
            <FiCheck className="size-4" />
            Tayyor deb belgilash
          </button>
        )}
      </div>
    </article>
  )
}
