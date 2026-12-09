import { useCallback } from 'react'
import { useDispatch } from 'react-redux'
import { useNavigate } from 'react-router-dom'
import { toast } from 'react-toastify'
import api from '@/api/client'
import { logout } from '@/features/auth/authSlice'

export default function useLogout() {
  const dispatch = useDispatch()
  const navigate = useNavigate()

  return useCallback(async () => {
    try {
      await api.post('/auth/logout')
    } catch {
      // Sessiya allaqachon yopilgan bo'lishi mumkin.
    }

    dispatch(logout())
    toast.success('Tizimdan chiqdingiz')
    navigate('/login', { replace: true })
  }, [dispatch, navigate])
}
