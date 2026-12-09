import { useDispatch, useSelector } from 'react-redux'
import { toast } from 'react-toastify'
import {
  FiAward,
  FiBriefcase,
  FiCalendar,
  FiCheckCircle,
  FiLogOut,
  FiMail,
  FiMapPin,
  FiPhone,
  FiRefreshCw,
  FiServer,
  FiShield,
  FiStar,
} from 'react-icons/fi'
import PageHeader from '@/components/common/PageHeader'
import { selectUser } from '@/features/auth/authSlice'
import {
  fetchOrders,
  selectAverageRating,
  selectRatedCount,
  selectReadyOrders,
} from '@/features/orders/ordersSlice'
import useLogout from '@/hooks/useLogout'
import { formatDate, getInitials } from '@/utils/formatters'

function InfoRow({ icon: Icon, label, value }) {
  return (
    <div className="flex items-start gap-3 bg-base-100 p-4">
      <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-base-200 text-base-content/45">
        <Icon className="size-4" />
      </span>
      <div className="min-w-0">
        <p className="text-[10px] font-extrabold uppercase tracking-[0.16em] text-base-content/35">
          {label}
        </p>
        <p className="mt-1 truncate text-sm font-bold">{value || '—'}</p>
      </div>
    </div>
  )
}

export default function ProfilePage() {
  const dispatch = useDispatch()
  const user = useSelector(selectUser)
  const readyOrders = useSelector(selectReadyOrders)
  const ratedCount = useSelector(selectRatedCount)
  const averageRating = useSelector(selectAverageRating)
  const handleLogout = useLogout()

  const branch = user?.branch

  const handleRefreshOrders = async () => {
    try {
      await dispatch(fetchOrders()).unwrap()
      toast.success("Buyurtmalar serverdan yangilandi")
    } catch (message) {
      toast.error(message)
    }
  }

  return (
    <div className="animate-soft-rise space-y-5">
      <PageHeader
        eyebrow="Hisob"
        title="Profil"
        subtitle="Oshpaz ma'lumotlari, oshxona ko'rsatkichlari va sessiya holati."
      />

      <div className="grid gap-5 lg:grid-cols-[1.4fr_1fr]">
        <section className="surface overflow-hidden">
          <div className="bg-gradient-to-r from-primary/15 via-primary/5 to-transparent p-6">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
              <div className="avatar avatar-placeholder">
                <div className="w-16 rounded-full bg-primary text-primary-content">
                  <span className="text-lg font-extrabold">
                    {getInitials(user?.fullName)}
                  </span>
                </div>
              </div>

              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="text-xl font-extrabold tracking-tight">
                    {user?.fullName}
                  </h2>
                  <span className="rounded-full bg-primary/10 px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-wider text-primary">
                    Oshpaz
                  </span>
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-success/10 px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-wider text-success">
                    <span className="size-1.5 rounded-full bg-success" />
                    Faol
                  </span>
                </div>
                <p className="mt-1 text-sm text-base-content/50">
                  {branch?.name || 'Filial biriktirilmagan'}
                </p>
              </div>
            </div>
          </div>

          <div className="grid gap-px bg-base-300/60 sm:grid-cols-2">
            <InfoRow icon={FiMail} label="Email" value={user?.email} />
            <InfoRow icon={FiPhone} label="Telefon" value={user?.phone} />
            <InfoRow icon={FiMapPin} label="Filial" value={branch?.name} />
            <InfoRow icon={FiBriefcase} label="Lavozim" value="Oshpaz" />
            <InfoRow
              icon={FiCalendar}
              label="Ishga qabul qilingan"
              value={formatDate(user?.createdAt)}
            />
            <InfoRow
              icon={FiShield}
              label="Hisob holati"
              value={
                user?.status === 'active' ? 'Faol' : 'Faolsizlantirilgan'
              }
            />
          </div>
        </section>

        <div className="space-y-5">
          <section className="surface p-5">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-extrabold">Oshxona ko'rsatkichlari</h3>
              <span className="rounded-full bg-primary/10 px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-wider text-primary">
                Bugun
              </span>
            </div>

            <div className="mt-4 grid grid-cols-2 gap-3">
              <div className="rounded-field bg-base-200/60 p-3">
                <p className="inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-base-content/40">
                  <FiCheckCircle className="size-3.5" />
                  Tayyor
                </p>
                <p className="mt-1.5 text-xl font-extrabold">
                  {readyOrders.length} ta
                </p>
              </div>
              <div className="rounded-field bg-base-200/60 p-3">
                <p className="inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-base-content/40">
                  <FiStar className="size-3.5" />
                  Baholangan
                </p>
                <p className="mt-1.5 text-xl font-extrabold">
                  {ratedCount} ta
                </p>
              </div>
            </div>

            <div className="mt-4 rounded-field border border-base-300/70 p-3">
              <div className="flex items-center justify-between text-xs font-bold">
                <span className="inline-flex items-center gap-1.5 text-base-content/50">
                  <FiAward className="size-3.5" />
                  O'rtacha ta'm bahosi
                </span>
                <span className="text-primary">
                  {averageRating ? `${averageRating.toFixed(1)}/10` : '—'}
                </span>
              </div>
              <progress
                className="progress progress-primary mt-2 h-1.5"
                value={averageRating}
                max="10"
              />
              <p className="mt-2 text-[10px] font-medium text-base-content/40">
                10 ballik tizim · barcha baholangan buyurtmalar asosida
              </p>
            </div>

            <button
              type="button"
              onClick={handleRefreshOrders}
              className="btn btn-ghost btn-xs mt-3 w-full gap-1.5 text-base-content/40 hover:text-primary"
            >
              <FiRefreshCw className="size-3.5" />
              Buyurtmalarni yangilash
            </button>
          </section>

          <section className="surface p-5">
            <h3 className="text-sm font-extrabold">Tizim</h3>

            <div className="mt-4 space-y-2.5 text-xs font-semibold">
              <div className="flex items-center justify-between text-base-content/50">
                <span className="inline-flex items-center gap-2">
                  <FiServer className="size-3.5" />
                  API manzili
                </span>
                <span className="max-w-[180px] truncate font-mono text-[10px] text-base-content/70">
                  {import.meta.env.VITE_API_URL || 'http://localhost:3001'}
                </span>
              </div>
              <div className="flex items-center justify-between text-base-content/50">
                <span>Panel versiyasi</span>
                <span className="font-mono text-base-content/70">v0.1.0</span>
              </div>
            </div>

            <button
              type="button"
              onClick={handleLogout}
              className="btn btn-outline btn-error btn-sm mt-5 w-full gap-2"
            >
              <FiLogOut className="size-4" />
              Tizimdan chiqish
            </button>
          </section>
        </div>
      </div>
    </div>
  )
}
