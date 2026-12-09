import { useMemo, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { Link } from 'react-router-dom'
import { toast } from 'react-toastify'
import {
  FiAward,
  FiCheckCircle,
  FiClipboard,
  FiFilter,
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
} from '@/features/orders/ordersSlice'

const filters = [
  { id: 'all', label: 'Barchasi' },
  { id: 'unrated', label: 'Baholanmagan' },
  { id: 'rated', label: 'Baholangan' },
]

export default function ReadyOrdersPage() {
  const dispatch = useDispatch()
  const readyOrders = useSelector(selectReadyOrders)
  const ratedCount = useSelector(selectRatedCount)
  const averageRating = useSelector(selectAverageRating)

  const [filter, setFilter] = useState('all')

  const filteredOrders = useMemo(() => {
    if (filter === 'rated') {
      return readyOrders.filter((order) => order.rating != null)
    }
    if (filter === 'unrated') {
      return readyOrders.filter((order) => order.rating == null)
    }
    return readyOrders
  }, [filter, readyOrders])

  const handleRate = async (id, rating) => {
    try {
      await dispatch(rateOrder({ id, rating })).unwrap()
      toast.success(`#${id} buyurtma ta'mi ${rating}/10 baholandi`)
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
      label: 'Baholangan',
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
        subtitle="Tayyorlangan taomlarni 10 ballik tizimda baholang va sifatni kuzatib boring."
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
        <div className="no-scrollbar flex gap-2 overflow-x-auto">
          {filters.map((item) => {
            const active = filter === item.id

            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setFilter(item.id)}
                className={`shrink-0 rounded-full px-4 py-2 text-xs font-bold transition ${
                  active
                    ? 'bg-primary text-primary-content shadow-sm'
                    : 'bg-base-200/70 text-base-content/55 hover:text-base-content'
                }`}
              >
                {item.label}
              </button>
            )
          })}
        </div>

        <p className="inline-flex items-center gap-1.5 px-1 text-xs font-semibold text-base-content/40">
          <FiFilter className="size-3.5" />
          1 — past, 10 — a'lo
        </p>
      </div>

      {filteredOrders.length > 0 ? (
        <div className="grid gap-4 md:grid-cols-2 2xl:grid-cols-3">
          {filteredOrders.map((order) => (
            <ReadyOrderCard
              key={order.id}
              order={order}
              onRate={handleRate}
            />
          ))}
        </div>
      ) : (
        <EmptyState
          icon={FiCheckCircle}
          title={
            readyOrders.length === 0
              ? "Hozircha tayyor buyurtma yo'q"
              : "Filtrga mos buyurtma topilmadi"
          }
          description={
            readyOrders.length === 0
              ? "Buyurtma tayyor deb belgilangach, shu yerda paydo bo'ladi va ta'mini baholashingiz mumkin."
              : "Boshqa filtrni tanlang yoki barcha buyurtmalarni ko'ring."
          }
          action={
            readyOrders.length === 0 ? (
              <Link to="/" className="btn btn-primary btn-sm gap-2">
                <FiClipboard className="size-4" />
                Buyurtmalarga o'tish
              </Link>
            ) : (
              <button
                type="button"
                onClick={() => setFilter('all')}
                className="btn btn-sm"
              >
                Filtrni tozalash
              </button>
            )
          }
        />
      )}
    </div>
  )
}
