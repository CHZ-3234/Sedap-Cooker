import { useMemo, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { Link } from 'react-router-dom'
import { toast } from 'react-toastify'
import {
  FiAward,
  FiCheckCircle,
  FiClipboard,
  FiClock,
  FiFilter,
  FiSend,
  FiStar,
} from 'react-icons/fi'
import EmptyState from '@/components/common/EmptyState'
import PageHeader from '@/components/common/PageHeader'
import ReadyOrderCard from '@/components/orders/ReadyOrderCard'
import {
  fetchOrders,
  rateOrder,
  selectAverageRating,
  selectRatedCount,
  selectReadyOrders,
  selectSentOrders,
} from '@/features/orders/ordersSlice'

const HISTORY_TABS = [
  { id: 'today', label: 'Bugun' },
  { id: 'week', label: '7 kun' },
  { id: 'all', label: 'Hammasi' },
]

function isSameDay(a, b) {
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  )
}

function filterSentByTab(orders, tab) {
  if (tab === 'all') return orders
  const now = new Date()
  if (tab === 'today') {
    return orders.filter((o) => {
      const d = new Date(o.completedAt || o.readyAt || o.createdAt)
      return !Number.isNaN(d.getTime()) && isSameDay(d, now)
    })
  }
  // week
  const from = new Date(now)
  from.setDate(now.getDate() - 6)
  from.setHours(0, 0, 0, 0)
  return orders.filter((o) => {
    const d = new Date(o.completedAt || o.readyAt || o.createdAt)
    return !Number.isNaN(d.getTime()) && d >= from
  })
}

export default function ReadyOrdersPage() {
  const dispatch = useDispatch()
  const readyOrders = useSelector(selectReadyOrders)
  const sentOrders = useSelector(selectSentOrders)
  const ratedCount = useSelector(selectRatedCount)
  const averageRating = useSelector(selectAverageRating)
  const [historyTab, setHistoryTab] = useState('today')

  const visibleSentOrders = useMemo(
    () => filterSentByTab(sentOrders, historyTab),
    [sentOrders, historyTab],
  )

  const handleRate = async (id, rating) => {
    try {
      await dispatch(rateOrder({ id, rating })).unwrap()
      toast.success(`#${id} buyurtma ${rating}/10 baho bilan yuborildi`)
      // Yuborilgan buyurtma darhol "Tayyor buyurtmalar" ro'yxatidan o'chadi.
      dispatch(fetchOrders())
    } catch (message) {
      toast.error(message)
    }
  }

  const stats = [
    {
      label: 'Tayyor buyurtmalar',
      value: `${readyOrders.length} ta`,
      icon: FiCheckCircle,
      tone: 'bg-success/10 text-success',
    },
    {
      label: 'Yuborilgan',
      value: `${ratedCount} ta`,
      icon: FiStar,
      tone: 'bg-warning/15 text-warning',
    },
    {
      label: "O'rtacha ta'm",
      value: averageRating ? `${averageRating.toFixed(1)}/10` : '—',
      icon: FiAward,
      tone: 'bg-primary/10 text-primary',
    },
  ]

  return (
    <div className="animate-soft-rise space-y-5">
      <PageHeader
        eyebrow="Sifat nazorati"
        title="Tayyor buyurtmalar"
        subtitle="Tayyorlangan taomlarni 10 ballik tizimda baholang va yuboring. Yuborilganlar bu ro'yxatdan o'chadi."
        actions={
          <Link to="/" className="btn btn-ghost btn-sm gap-2">
            <FiClipboard className="size-4" />
            Faol buyurtmalar
          </Link>
        }
      />

      <div className="grid gap-3 sm:grid-cols-3">
        {stats.map(({ label, value, icon: Icon, tone }) => (
          <div key={label} className="surface flex items-center gap-3 p-4">
            <span
              className={`grid size-10 shrink-0 place-items-center rounded-xl ${tone}`}
            >
              <Icon className="size-4" />
            </span>
            <div>
              <p className="text-xs font-bold text-base-content/45">{label}</p>
              <p className="text-lg font-extrabold leading-tight">{value}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="surface flex flex-col gap-3 p-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="inline-flex items-center gap-2 text-xs font-semibold text-base-content/55">
          <FiSend className="size-3.5 text-primary" />
          Yuborilgan buyurtmalar Monitor va Owner hisobotiga o'tadi.
        </p>
        <p className="inline-flex items-center gap-1.5 px-1 text-xs font-semibold text-base-content/40">
          <FiFilter className="size-3.5" />
          1 — past, 10 — a'lo
        </p>
      </div>

      {readyOrders.length > 0 ? (
        <div className="grid gap-4 md:grid-cols-2 2xl:grid-cols-3">
          {readyOrders.map((order) => (
            <ReadyOrderCard key={order.id} order={order} onRate={handleRate} />
          ))}
        </div>
      ) : (
        <EmptyState
          icon={FiCheckCircle}
          title="Hozircha tayyor buyurtma yo'q"
          description="Buyurtma tayyor deb belgilangach, shu yerda paydo bo'ladi. Baholab yuborsangiz, ro'yxatdan o'chadi va tarixga tushadi."
          action={
            <Link to="/" className="btn btn-primary btn-sm gap-2">
              <FiClipboard className="size-4" />
              Buyurtmalarga o'tish
            </Link>
          }
        />
      )}

      <div className="space-y-3">
        <div className="surface flex flex-col gap-3 p-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="inline-flex items-center gap-2 text-sm font-extrabold">
              <FiClock className="size-4 text-primary" />
              Yuborilgan buyurtmalar tarixi
            </p>
            <p className="mt-0.5 text-xs font-semibold text-base-content/45">
              Baholanib yuborilgan buyurtmalar shu yerda saqlanadi.
            </p>
          </div>
          <div className="no-scrollbar flex gap-2 overflow-x-auto">
            {HISTORY_TABS.map((tab) => {
              const active = historyTab === tab.id
              const count =
                tab.id === 'all' ? sentOrders.length : filterSentByTab(sentOrders, tab.id).length
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setHistoryTab(tab.id)}
                  className={`flex shrink-0 items-center gap-2 rounded-full px-4 py-2 text-xs font-bold transition ${
                    active
                      ? 'bg-primary text-primary-content shadow-sm'
                      : 'bg-base-200/70 text-base-content/55 hover:text-base-content'
                  }`}
                >
                  {tab.label}
                  <span
                    className={`rounded-full px-1.5 py-0.5 text-[10px] tabular-nums ${
                      active ? 'bg-white/20 text-primary-content' : 'bg-base-100 text-base-content/45'
                    }`}
                  >
                    {count}
                  </span>
                </button>
              )
            })}
          </div>
        </div>

        {visibleSentOrders.length > 0 ? (
          <div className="grid gap-4 md:grid-cols-2 2xl:grid-cols-3">
            {visibleSentOrders.map((order) => (
              <ReadyOrderCard key={order.id} order={order} onRate={handleRate} />
            ))}
          </div>
        ) : (
          <div className="surface p-6 text-center text-sm font-semibold text-base-content/45">
            Tanlangan davr uchun yuborilgan buyurtmalar yo'q.
          </div>
        )}
      </div>
    </div>
  )
}
