import { FiClock } from 'react-icons/fi'
import RatingInput from '@/components/orders/RatingInput'
import { orderTypeLabels } from '@/data/orders'
import { formatTime, ratingLabel, ratingTone } from '@/utils/formatters'

function orderTypeText(order) {
  if (order.type === 'dine-in') return `Stol ${order.table}`
  return orderTypeLabels[order.type] || order.type
}

export default function ReadyOrderCard({ order, onRate }) {
  const submitted = order.status === 'sent'
  return (
    <article className="surface flex flex-col overflow-hidden">
      <div className="flex items-start justify-between gap-3 border-b border-base-300/70 p-4">
        <div className="flex min-w-0 items-center gap-3">
          <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-success/10 text-xs font-extrabold text-success">
            #{order.id}
          </span>
          <div className="min-w-0">
            <p className="truncate text-sm font-extrabold">
              {orderTypeText(order)}
            </p>
            <p className="mt-0.5 inline-flex items-center gap-1 text-[11px] font-semibold text-base-content/45">
              <FiClock className="size-3" />
              Tayyor: {formatTime(order.readyAt)}
              {order.customer ? ` · ${order.customer}` : ''}
            </p>
          </div>
        </div>

        <span
          className={`shrink-0 rounded-full px-2.5 py-1 text-[10px] font-extrabold ${ratingTone(
            order.rating,
          )}`}
        >
          {submitted
            ? `Yuborildi · ${order.rating}/10`
            : order.rating != null
              ? `${order.rating}/10 · ${ratingLabel(order.rating)}`
              : 'Baholanmagan'}
        </span>
      </div>

      <div className="flex-1 space-y-1.5 p-4">
        {order.items.map((item) => (
          <div key={`${order.id}-${item.name}`}>
            <div className="flex items-center gap-2 text-sm">
              <span className="text-base">{item.emoji}</span>
              <span className="flex-1 font-semibold">{item.name}</span>
              <span className="text-xs font-bold text-base-content/40">
                ×{item.quantity}
              </span>
            </div>
            {item.removedIngredients?.length > 0 && (
              <p className="pl-7 text-[11px] font-semibold text-error">
                Olib tashlash: {item.removedIngredients.join(', ')}
              </p>
            )}
            {item.note && (
              <p className="pl-7 text-[11px] font-semibold text-base-content/55">
                Izoh: {item.note}
              </p>
            )}
          </div>
        ))}
      </div>

      <div className="border-t border-base-300/70 p-4">
        <RatingInput
          key={`${order.id}-${order.rating}`}
          value={order.rating}
          submitted={submitted}
          onRate={(rating) => onRate(order.id, rating)}
        />
      </div>
    </article>
  )
}
