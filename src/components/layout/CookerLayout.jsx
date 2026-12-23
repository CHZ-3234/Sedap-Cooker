import { useEffect, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { Outlet } from 'react-router-dom'
import Navbar from '@/components/layout/Navbar'
import Sidebar from '@/components/layout/Sidebar'
import LockScreen from '@/components/shift/LockScreen'
import PresenceMonitor from '@/components/shift/PresenceMonitor'
import StartShift from '@/components/shift/StartShift'
import { fetchOrders, selectOrders } from '@/features/orders/ordersSlice'
import { selectShift, selectShiftActive } from '@/features/shift/shiftSlice'
import { useOrderAlerts } from '@/hooks/useOrderAlerts'

const currentYear = new Date().getFullYear()

export default function CookerLayout() {
  const dispatch = useDispatch()
  const orders = useSelector(selectOrders)
  const status = useSelector((state) => state.orders.status)
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const shiftActive = useSelector(selectShiftActive)
  const { locked } = useSelector(selectShift)

  // No chimes before the shift starts or while the panel is locked: the orders are hidden then.
  useOrderAlerts(orders, shiftActive && !locked ? status : 'idle')

  useEffect(() => {
    dispatch(fetchOrders())
    const timer = setInterval(() => dispatch(fetchOrders()), 5000)
    return () => clearInterval(timer)
  }, [dispatch])

  return (
    <div className="drawer lg:drawer-open">
      <input
        id="cooker-drawer"
        type="checkbox"
        className="drawer-toggle"
        checked={sidebarOpen}
        onChange={(event) => setSidebarOpen(event.target.checked)}
      />

      <div className="drawer-content flex min-h-screen flex-col">
        <Navbar onMenu={() => setSidebarOpen(true)} />
        {shiftActive && <PresenceMonitor />}
        {shiftActive && locked && <LockScreen />}

        <main className="flex-1 px-4 py-5 sm:px-6 lg:px-8">
          <div className="mx-auto w-full max-w-[1500px]">
            {/* No orders before the shift starts: the pages are not even mounted. */}
            {shiftActive ? <Outlet /> : <StartShift />}
          </div>
        </main>

        <footer className="px-4 pb-5 pt-2 text-center text-[10px] font-semibold text-base-content/35 sm:px-6 lg:px-8">
          © {currentYear} Sedap · Cooker panel
        </footer>
      </div>

      <div className="drawer-side z-40">
        <label
          htmlFor="cooker-drawer"
          aria-label="Menyuni yopish"
          className="drawer-overlay"
        />
        <Sidebar onNavigate={() => setSidebarOpen(false)} />
      </div>
    </div>
  )
}
