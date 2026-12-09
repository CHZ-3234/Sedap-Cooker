import { useMemo, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { Link } from 'react-router-dom'
import { toast } from 'react-toastify'
import {
  FiActivity,
  FiArrowRight,
  FiCalendar,
  FiCheckCircle,
  FiClipboard,
} from 'react-icons/fi'
import EmptyState from '@/components/common/EmptyState'
import PageHeader from '@/components/common/PageHeader'
import OrderCard from '@/components/orders/OrderCard'
import {
  fetchOrders,
  selectCookingOrders,
  selectNewOrders,
  selectReadyOrders,
  updateOrderStatus,
} from '@/features/orders/ordersSlice'

const today = new Date().toLocaleDateString('uz-UZ', {
  day: '2-digit',
  month: 'long',
  year: 'numeric',
})

export default function OrdersPage() {
  const dispatch = useDispatch()
  const newOrders = useSelector(selectNewOrders)
  const cookingOrders = useSelector(selectCookingOrders)
  const readyOrders = useSelector(selectReadyOrders)

  const [tab, setTab] = useState('new')

  const tabs = useMemo(
    () => [
      { id: 'new', label: 'Yangi', count: newOrders.length, icon: FiClipboard },
      {
        id: 'cooking',
        label: 'Tayyorlanmoqda',
        count: cookingOrders.length,
        icon: FiActivity,
      },
    ],
    [newOrders.length, cookingOrders.length],
  )

  const visibleOrders = tab === 'new' ? newOrders : cookingOrders

  const handleStart = async (id) => {
    try {
      await dispatch(
        updateOrderStatus({ id, status: 'preparing' }),
      ).unwrap()
      toast.success(`#${id} buyurtma tayyorlashga olindi`)
      dispatch(fetchOrders())
    } catch (message) {
      toast.error(message)
    }
  }

  const handleReady = async (id) => {
    try {
      await dispatch(updateOrderStatus({ id, status: 'ready' })).unwrap()
      toast.success(`#${id} tayyor. Ta'mini baholang!`)
      dispatch(fetchOrders())
    } catch (message) {
      toast.error(message)
    }
  }

  return (
    <div className="animate-soft-rise space-y-5">
      <PageHeader
        eyebrow="Oshxona"
        title="Buyurtmalar"
        subtitle="Yangi buyurtmalarni tayyorlashga oling va tayyor bo'lganda belgilang."
        actions={
          <span className="inline-flex items-center gap-2 rounded-full border border-base-300/70 bg-base-100 px-3 py-2 text-xs font-bold text-base-content/60">
            <FiCalendar className="size-3.5 text-primary" />
            {today}
          </span>
        }
      />

      <div className="grid gap-3 sm:grid-cols-3">
        <div className="surface flex items-center gap-3 p-4">
          <span className="grid size-10 place-items-center rounded-xl bg-info/10 text-info">
            <FiClipboard className="size-4" />
          </span>
          <div>
            <p className="text-xs font-bold text-base-content/45">Yangi</p>
            <p className="text-lg font-extrabold leading-tight">
              {newOrders.length} ta
            </p>
          </div>
        </div>

        <div className="surface flex items-center gap-3 p-4">
          <span className="grid size-10 place-items-center rounded-xl bg-warning/15 text-warning">
            <FiActivity className="size-4" />
          </span>
          <div>
            <p className="text-xs font-bold text-base-content/45">
              Tayyorlanmoqda
            </p>
            <p className="text-lg font-extrabold leading-tight">
              {cookingOrders.length} ta
            </p>
          </div>
        </div>

        <Link
          to="/ready"
          className="surface group flex items-center gap-3 p-4 transition hover:border-primary/40 hover:shadow-md"
        >
          <span className="grid size-10 place-items-center rounded-xl bg-success/10 text-success">
            <FiCheckCircle className="size-4" />
          </span>
          <div className="flex-1">
            <p className="text-xs font-bold text-base-content/45">Tayyor</p>
            <p className="text-lg font-extrabold leading-tight">
              {readyOrders.length} ta
            </p>
          </div>
          <FiArrowRight className="size-4 text-base-content/30 transition group-hover:translate-x-0.5 group-hover:text-primary" />
        </Link>
      </div>

      <div className="surface flex flex-col gap-3 p-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="no-scrollbar flex gap-2 overflow-x-auto">
          {tabs.map(({ id, label, count, icon: Icon }) => {
            const active = tab === id

            return (
              <button
                key={id}
                type="button"
                onClick={() => setTab(id)}
                className={`flex shrink-0 items-center gap-2 rounded-full px-4 py-2 text-xs font-bold transition ${
                  active
                    ? 'bg-primary text-primary-content shadow-sm'
                    : 'bg-base-200/70 text-base-content/55 hover:text-base-content'
                }`}
              >
                <Icon className="size-3.5" />
                {label}
                <span
                  className={`rounded-full px-1.5 py-0.5 text-[10px] tabular-nums ${
                    active
                      ? 'bg-white/20 text-primary-content'
                      : 'bg-base-100 text-base-content/45'
                  }`}
                >
                  {count}
                </span>
              </button>
            )
          })}
        </div>

        <p className="px-1 text-xs font-semibold text-base-content/40">
          O'rtacha tayyorlash: 8–12 daqiqa
        </p>
      </div>

      {visibleOrders.length > 0 ? (
        <div className="grid gap-4 md:grid-cols-2 2xl:grid-cols-3">
          {visibleOrders.map((order) => (
            <OrderCard
              key={order.id}
              order={order}
              onStart={handleStart}
              onReady={handleReady}
            />
          ))}
        </div>
      ) : (
        <EmptyState
          icon={tab === 'new' ? FiClipboard : FiActivity}
          title={
            tab === 'new'
              ? "Yangi buyurtmalar yo'q"
              : "Tayyorlanayotgan buyurtmalar yo'q"
          }
          description={
            tab === 'new'
              ? "Kassadan yangi buyurtma kelganda shu yerda paydo bo'ladi."
              : "Yangi buyurtmani tayyorlashga olinganda shu bo'limga o'tadi."
          }
          action={
            tab === 'new' && cookingOrders.length > 0 ? (
              <button
                type="button"
                onClick={() => setTab('cooking')}
                className="btn btn-primary btn-sm gap-2"
              >
                <FiActivity className="size-4" />
                Tayyorlanayotganlarni ko'rish
              </button>
            ) : null
          }
        />
      )}
    </div>
  )
}
