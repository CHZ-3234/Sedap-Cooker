import { useDispatch, useSelector } from 'react-redux'
import { Link } from 'react-router-dom'
import { toast } from 'react-toastify'
import {
  FiAward,
  FiCheckCircle,
  FiClipboard,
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
} from '@/features/orders/ordersSlice'

export default function ReadyOrdersPage() {
  const dispatch = useDispatch()
  const readyOrders = useSelector(selectReadyOrders)
  const ratedCount = useSelector(selectRatedCount)
  const averageRating = useSelector(selectAverageRating)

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
          description="Buyurtma tayyor deb belgilangach, shu yerda paydo bo'ladi. Baholab yuborsangiz, ro'yxatdan o'chadi va hisobotga o'tadi."
          action={
            <Link to="/" className="btn btn-primary btn-sm gap-2">
              <FiClipboard className="size-4" />
              Buyurtmalarga o'tish
            </Link>
          }
        />
      )}
    </div>
  )
}
