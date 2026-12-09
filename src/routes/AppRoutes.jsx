import { Route, Routes } from 'react-router-dom'
import CookerLayout from '@/components/layout/CookerLayout'
import LoginPage from '@/pages/auth/LoginPage'
import NotFoundPage from '@/pages/NotFoundPage'
import OrdersPage from '@/pages/orders/OrdersPage'
import ProfilePage from '@/pages/profile/ProfilePage'
import ReadyOrdersPage from '@/pages/ready/ReadyOrdersPage'
import ProtectedRoute from '@/routes/ProtectedRoute'
import PublicRoute from '@/routes/PublicRoute'

export default function AppRoutes() {
  return (
    <Routes>
      <Route element={<PublicRoute />}>
        <Route path="/login" element={<LoginPage />} />
      </Route>

      <Route element={<ProtectedRoute />}>
        <Route element={<CookerLayout />}>
          <Route index element={<OrdersPage />} />
          <Route path="ready" element={<ReadyOrdersPage />} />
          <Route path="profile" element={<ProfilePage />} />
        </Route>
      </Route>

      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  )
}
