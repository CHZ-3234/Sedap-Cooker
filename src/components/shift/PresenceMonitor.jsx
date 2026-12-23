import { useEffect, useRef, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { toast } from 'react-toastify'
import { FiAlertTriangle, FiEye } from 'react-icons/fi'
import api from '@/api/client'
import { selectUser } from '@/features/auth/authSlice'
import { recordCheck, selectShift } from '@/features/shift/shiftSlice'
import { detectDescriptor, loadFaceApi, matchesWorker, startCamera, stopCamera } from '@/utils/face'

const DEFAULT_CHECK_MIN = 5
const RETRY_MS = 30 * 1000 // after a missed check, look again soon
const ATTEMPTS = 3 // frames tried inside one check
const ATTEMPT_GAP_MS = 1000

// While the shift runs, every `settings.faceCheckMin` minutes the camera switches on by itself,
// checks that the worker's own face is in front of it, and switches off again.
// Between checks the camera is off. Nothing to press.
// A missed check is logged and warned about; two in a row lock the panel (see LockScreen).
export default function PresenceMonitor() {
  const dispatch = useDispatch()
  const user = useSelector(selectUser)
  const { locked, misses } = useSelector(selectShift)
  const videoRef = useRef(null)
  const [checking, setChecking] = useState(false)

  useEffect(() => {
    if (locked) return undefined
    let active = true
    let stream = null
    let timer = null
    let worker = null
    let intervalMs = DEFAULT_CHECK_MIN * 60 * 1000

    const closeCamera = () => {
      stopCamera(stream)
      stream = null
      if (videoRef.current) videoRef.current.srcObject = null
    }

    // 'ok' | 'none' (no face) | 'many' | 'other' (someone else) | 'camera'
    const look = async () => {
      try {
        stream = await startCamera(videoRef.current)
      } catch {
        return 'camera'
      }
      let reason = 'none'
      for (let attempt = 0; attempt < ATTEMPTS; attempt += 1) {
        try {
          const result = await detectDescriptor(videoRef.current)
          if (result.error === 'many') reason = 'many'
          else if (result.error === 'none') reason = reason === 'other' ? 'other' : 'none'
          else if (matchesWorker(result.descriptor, worker)) return 'ok'
          else reason = 'other'
        } catch {
          reason = 'camera'
        }
        if (attempt < ATTEMPTS - 1) await new Promise((resolve) => setTimeout(resolve, ATTEMPT_GAP_MS))
      }
      return reason
    }

    const check = async () => {
      if (!active) return
      setChecking(true)
      let reason
      try {
        reason = await look()
      } finally {
        closeCamera()
        if (active) setChecking(false)
      }
      if (!active) return

      const ok = reason === 'ok'
      if (!ok) toast.warning('Kameraga qarang: yuzingiz tekshiruvda topilmadi')
      const result = await dispatch(recordCheck({ ok, reason }))
      if (!active || result.payload?.locked) return
      timer = setTimeout(check, ok ? intervalMs : RETRY_MS)
    }

    const init = async () => {
      try {
        const [{ data }, { data: settings }] = await Promise.all([
          api.get(`/workers/${user.id}`),
          api.get('/settings').catch(() => ({ data: {} })),
          loadFaceApi(),
        ])
        worker = data
        const minutes = Number(settings?.faceCheckMin)
        if (minutes > 0) intervalMs = minutes * 60 * 1000
      } catch {
        // without the face model or the worker the first check will simply fail
        worker = { faceDescriptor: null }
      }
      if (active) timer = setTimeout(check, intervalMs)
    }

    init()
    return () => {
      active = false
      clearTimeout(timer)
      closeCamera()
    }
  }, [locked, user.id, dispatch])

  if (locked) return null

  return (
    <div className="fixed bottom-4 right-4 z-30 flex items-center gap-2 rounded-box border border-base-300/70 bg-base-100 p-1.5 pr-3 shadow-lg">
      <video
        ref={videoRef}
        muted
        playsInline
        className={`-scale-x-100 rounded-field bg-neutral object-cover ${checking ? 'size-12' : 'hidden'}`}
      />
      <div className="text-[11px] font-semibold leading-tight">
        {checking ? (
          <span className="flex items-center gap-1 text-base-content/70">
            <FiEye className="size-3.5 animate-pulse text-accent" />
            Tekshirilmoqda...
          </span>
        ) : misses > 0 ? (
          <span className="flex items-center gap-1 text-warning">
            <FiAlertTriangle className="size-3.5" />
            Kameraga qarang
          </span>
        ) : (
          <span className="flex items-center gap-1 text-base-content/55">
            <FiEye className="size-3.5 text-success" />
            Kamera o'chiq · nazorat faol
          </span>
        )}
      </div>
    </div>
  )
}
