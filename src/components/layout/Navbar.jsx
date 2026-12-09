import { useEffect, useState } from 'react'
import { useSelector } from 'react-redux'
import { Link } from 'react-router-dom'
import {
  FiChevronDown,
  FiLogOut,
  FiMapPin,
  FiMenu,
  FiUser,
} from 'react-icons/fi'
import Logo from '@/components/common/Logo'
import { selectUser } from '@/features/auth/authSlice'
import { selectActiveOrders } from '@/features/orders/ordersSlice'
import useLogout from '@/hooks/useLogout'
import { getInitials } from '@/utils/formatters'

const initialNow = new Date()

function Clock() {
  const [now, setNow] = useState(initialNow)

  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 1000)
    return () => clearInterval(timer)
  }, [])

  return (
    <div className="hidden text-right sm:block">
      <p className="text-sm font-extrabold leading-none tabular-nums">
        {now.toLocaleTimeString('uz-UZ', {
          hour: '2-digit',
          minute: '2-digit',
          hour12: false,
        })}
      </p>
      <p className="mt-1 text-[10px] font-semibold uppercase tracking-wider text-base-content/40">
        {now.toLocaleDateString('uz-UZ', { day: '2-digit', month: 'short' })}
      </p>
    </div>
  )
}

export default function Navbar({ onMenu }) {
  const user = useSelector(selectUser)
  const activeCount = useSelector(selectActiveOrders).length
  const handleLogout = useLogout()

  const branchName = user?.branch?.name || 'Filial belgilanmagan'
  const initials = getInitials(user?.fullName)

  return (
    <header className="sticky top-0 z-30 border-b border-base-300/70 bg-base-100/85 backdrop-blur-lg">
      <div className="flex h-16 items-center gap-2 px-4 sm:gap-4 sm:px-6 lg:px-8">
        <button
          type="button"
          onClick={onMenu}
          className="btn btn-square btn-ghost btn-sm lg:hidden"
          aria-label="Menyuni ochish"
        >
          <FiMenu className="size-5" />
        </button>

        <div className="lg:hidden">
          <Logo subtitle={null} />
        </div>

        <div className="hidden min-w-0 items-center gap-2 lg:flex">
          <span className="inline-flex max-w-[320px] items-center gap-1.5 truncate rounded-full bg-primary/10 px-3 py-1.5 text-xs font-bold text-primary">
            <FiMapPin className="size-3.5 shrink-0" />
            <span className="truncate">{branchName}</span>
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-primary/10 px-3 py-1.5 text-xs font-bold text-primary">
            <span className="size-1.5 animate-pulse rounded-full bg-primary" />
            Navbatda {activeCount} ta
          </span>
        </div>

        <div className="ml-auto flex items-center gap-2 sm:gap-3">
          <Clock />

          <div className="h-8 w-px bg-base-300/70" />

          <div className="dropdown dropdown-end">
            <div
              tabIndex={0}
              role="button"
              className="flex cursor-pointer items-center gap-2 rounded-full border border-base-300/70 bg-base-100 py-1 pl-1 pr-2 transition hover:bg-base-200"
            >
              <div className="avatar avatar-placeholder">
                <div className="w-9 rounded-full bg-primary text-primary-content">
                  <span className="text-xs font-extrabold">{initials}</span>
                </div>
              </div>
              <div className="hidden text-left sm:block">
                <p className="max-w-[150px] truncate text-xs font-extrabold leading-none">
                  {user?.fullName}
                </p>
                <p className="mt-1 text-[10px] font-semibold uppercase tracking-wider text-base-content/40">
                  Oshpaz
                </p>
              </div>
              <FiChevronDown className="hidden size-4 text-base-content/40 sm:block" />
            </div>

            <ul
              tabIndex={0}
              className="dropdown-content menu z-50 mt-2 w-56 gap-1 rounded-box border border-base-300/70 bg-base-100 p-2 shadow-xl"
            >
              <li className="menu-title px-3 py-1 text-[10px] uppercase tracking-[0.2em]">
                {user?.email}
              </li>
              <li>
                <Link to="/profile">
                  <FiUser className="size-4" />
                  Profil
                </Link>
              </li>
              <li>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="text-error hover:bg-error/10 hover:text-error"
                >
                  <FiLogOut className="size-4" />
                  Tizimdan chiqish
                </button>
              </li>
            </ul>
          </div>
        </div>
      </div>
    </header>
  )
}
