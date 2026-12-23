import { useCallback } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { useNavigate } from 'react-router-dom'
import { toast } from 'react-toastify'
import { recordLeave } from '@/features/attendance/attendanceApi'
import { logout, selectUser } from '@/features/auth/authSlice'

export default function useLogout() {
  const dispatch = useDispatch()
  const navigate = useNavigate()
  const userId = useSelector(selectUser)?.id

  return useCallback(async () => {
    // Logging out ends the shift: stamp the departure time. It must work even if this fails.
    if (userId) {
      try {
        await recordLeave(userId)
      } catch {
        // ignore: attendance is a side effect of logging out
      }
    }
    dispatch(logout())
    toast.success('Tizimdan chiqdingiz')
    navigate('/login', { replace: true })
  }, [dispatch, navigate, userId])
}
