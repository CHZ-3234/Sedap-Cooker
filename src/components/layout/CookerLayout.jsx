import { useEffect, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { Outlet } from 'react-router-dom'
import Navbar from '@/components/layout/Navbar'
import Sidebar from '@/components/layout/Sidebar'
import { fetchOrders, selectOrders } from '@/features/orders/ordersSlice'
import { useOrderAlerts } from '@/hooks/useOrderAlerts'

const currentYear = new Date().getFullYear()

export default function CookerLayout() {
  const dispatch = useDispatch()
  const orders = useSelector(selectOrders)
  const status = useSelector((state) => state.orders.status)
  const [sidebarOpen, setSidebarOpen] = useState(false)

  useOrderAlerts(orders, status)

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

        <main className="flex-1 px-4 py-5 sm:px-6 lg:px-8">
          <div className="mx-auto w-full max-w-[1500px]">
            <Outlet />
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
