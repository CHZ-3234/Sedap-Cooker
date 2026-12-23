import { useCallback, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { toast } from 'react-toastify'
import { FiPlay, FiUserCheck } from 'react-icons/fi'
import { selectUser } from '@/features/auth/authSlice'
import { startShift } from '@/features/shift/shiftSlice'
import FaceVerify from '@/components/shift/FaceVerify'

// Shown instead of the pages until the shift starts: the cashier is logged in,
// but cannot take orders before the face check passes.
export default function StartShift() {
  const dispatch = useDispatch()
  const user = useSelector(selectUser)
  const [verifying, setVerifying] = useState(false)

  const handleVerified = useCallback(async () => {
    const result = await dispatch(startShift(user.id))
    if (startShift.fulfilled.match(result)) {
      toast.success('Ish boshlandi')
    } else {
      toast.error(result.payload || 'Ishni boshlab bo\'lmadi')
      setVerifying(false)
    }
  }, [dispatch, user.id])

  return (
    <div className="mx-auto mt-6 max-w-md rounded-box border border-base-300/70 bg-base-100 p-6 text-center shadow-sm sm:mt-12">
      <span className="mx-auto grid size-14 place-items-center rounded-full bg-accent/15 text-accent">
        <FiUserCheck className="size-7" />
      </span>
      <h2 className="mt-4 text-xl font-extrabold tracking-tight">
        {user.fullName.split(' ')[0]}, ish hali boshlanmagan
      </h2>
      <p className="mt-2 text-sm text-base-content/55">
        Buyurtmalarni ko'rish va tayyorlash uchun «Ishni boshlash» ni bosing va yuzingizni tasdiqlang. Ish davomida kamera
        sizning joyingizda ekanligingizni o'zi tekshirib turadi.
      </p>

      {verifying ? (
        <div className="mt-6 text-left">
          <FaceVerify workerId={user.id} onVerified={handleVerified} onCancel={() => setVerifying(false)} />
        </div>
      ) : (
        <button type="button" onClick={() => setVerifying(true)} className="btn btn-accent btn-lg mt-6 w-full gap-2">
          <FiPlay className="size-4" />
          Ishni boshlash
        </button>
      )}
    </div>
  )
}
