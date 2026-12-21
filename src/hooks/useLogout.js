import { useCallback } from 'react'
import { useDispatch } from 'react-redux'
import { useNavigate } from 'react-router-dom'
import { toast } from 'react-toastify'
import { logout } from '@/features/auth/authSlice'

export default function useLogout() {
  const dispatch = useDispatch()
  const navigate = useNavigate()

  return useCallback(() => {
    // json-server da /auth/logout yo'q: faqat lokal sessiyani tozalaymiz.
    dispatch(logout())
    toast.success('Tizimdan chiqdingiz')
    navigate('/login', { replace: true })
  }, [dispatch, navigate])
}
