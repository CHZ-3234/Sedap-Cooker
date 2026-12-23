import { NavLink } from 'react-router-dom'
import { useSelector } from 'react-redux'
import { FiActivity } from 'react-icons/fi'
import Logo from '@/components/common/Logo'
import { navigation } from '@/config/navigation'
import { selectActiveOrders } from '@/features/orders/ordersSlice'
import { selectShift, selectShiftActive } from '@/features/shift/shiftSlice'

export default function Sidebar({ onNavigate }) {
  const activeCount = useSelector(selectActiveOrders).length
  const active = useSelector(selectShiftActive)
  const { locked } = useSelector(selectShift)

  return (
    <aside className="flex h-full w-72 flex-col border-r border-base-300/70 bg-base-100">
      <div className="flex h-16 shrink-0 items-center border-b border-base-300/70 px-5">
        <Logo />
      </div>

      <nav className="flex-1 space-y-1 overflow-y-auto p-4">
        <p className="px-3 pb-2 pt-1 text-[10px] font-extrabold uppercase tracking-[0.22em] text-base-content/35">
          Oshxona
        </p>

        {navigation.map(({ to, label, icon: Icon, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            onClick={onNavigate}
            className={({ isActive }) =>
              `nav-item ${isActive ? 'nav-item-active' : ''}`
            }
          >
            <Icon className="size-[18px]" />
            <span>{label}</span>
          </NavLink>
        ))}
      </nav>

      <div className="shrink-0 space-y-3 border-t border-base-300/70 p-4">
        <div className="rounded-field bg-base-200/70 p-3">
          <div className="flex items-center justify-between text-xs font-semibold">
            <span className="inline-flex items-center gap-1.5 text-base-content/50">
              <FiActivity className="size-3.5" />
              Oshxona holati
            </span>
            <span className={`inline-flex items-center gap-1.5 ${!active ? 'text-base-content/50' : locked ? 'text-error' : 'text-success'}`}>
              <span className={`size-1.5 rounded-full ${!active ? 'bg-base-content/30' : locked ? 'bg-error' : 'animate-pulse bg-success'}`} />
              {!active ? 'Ish boshlanmagan' : locked ? 'Qulflangan' : 'Faol'}
            </span>
          </div>
          <p className="mt-2 text-sm font-bold">
            {activeCount} ta faol buyurtma
          </p>
          <p className="text-xs text-base-content/50">
            Navbat real vaqtda yangilanadi
          </p>
        </div>

        <p className="text-center text-[10px] font-semibold text-base-content/35">
          Sedap POS · Cooker v0.1.0
        </p>
      </div>
    </aside>
  )
}
