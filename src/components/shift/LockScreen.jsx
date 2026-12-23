import { useCallback } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { toast } from 'react-toastify'
import { FiLock } from 'react-icons/fi'
import { selectUser } from '@/features/auth/authSlice'
import { recordCheck } from '@/features/shift/shiftSlice'
import FaceVerify from '@/components/shift/FaceVerify'

// Covers the panel after two missed presence checks in a row; only the cashier's own face opens it.
export default function LockScreen() {
  const dispatch = useDispatch()
  const user = useSelector(selectUser)

  const handleVerified = useCallback(async () => {
    await dispatch(recordCheck({ ok: true, reason: 'unlock' }))
    toast.success('Davom etishingiz mumkin')
  }, [dispatch])

  return (
    <div className="fixed inset-0 z-50 grid place-items-center overflow-y-auto bg-base-100/95 p-4 backdrop-blur-sm">
      <div className="w-full max-w-md rounded-box border border-base-300/70 bg-base-100 p-6 shadow-xl">
        <div className="text-center">
          <span className="mx-auto grid size-14 place-items-center rounded-full bg-error/10 text-error">
            <FiLock className="size-7" />
          </span>
          <h2 className="mt-4 text-xl font-extrabold tracking-tight">Panel qulflandi</h2>
          <p className="mt-2 text-sm text-base-content/55">
            Ketma-ket ikki tekshiruvda yuzingiz topilmadi. Davom etish uchun yuzingizni tasdiqlang.
          </p>
        </div>
        <div className="mt-5">
          <FaceVerify workerId={user.id} onVerified={handleVerified} />
        </div>
      </div>
    </div>
  )
}
