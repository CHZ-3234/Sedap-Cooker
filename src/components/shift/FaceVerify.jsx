import { useEffect, useRef, useState } from 'react'
import { FiCamera } from 'react-icons/fi'
import api from '@/api/client'
import { detectDescriptor, loadFaceApi, matchesWorker, startCamera, stopCamera } from '@/utils/face'

const SCAN_INTERVAL_MS = 600
const CONFIRMATIONS = 2 // the worker's own face must match this many frames in a row

// Opens the camera and waits until the face matches `workerId` (and nobody else).
// Used to start the shift and to unlock the panel after missed presence checks.
export default function FaceVerify({ workerId, onVerified, onCancel }) {
  const videoRef = useRef(null)
  const [hint, setHint] = useState('Kamera va yuz modeli yuklanmoqda...')
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    let active = true
    let stream = null
    let timer = null

    async function run() {
      try {
        const [{ data: worker }] = await Promise.all([api.get(`/workers/${workerId}`), loadFaceApi()])
        if (!active) return

        if (!Array.isArray(worker.faceDescriptor)) {
          setFailed(true)
          setHint("Yuzingiz ro'yxatda yo'q. Owner yuzingizni ro'yxatga olishi kerak.")
          return
        }

        stream = await startCamera(videoRef.current)
        if (!active) {
          stopCamera(stream)
          return
        }
        setHint('Kameraga qarang...')

        let streak = 0
        const scan = async () => {
          if (!active) return
          try {
            const result = await detectDescriptor(videoRef.current)
            if (!active) return

            if (result.error === 'many') {
              setHint("Kadrda bir nechta yuz bor. Faqat o'zingiz qoling.")
              streak = 0
            } else if (result.error === 'none') {
              setHint('Kameraga qarang...')
              streak = 0
            } else if (matchesWorker(result.descriptor, worker)) {
              streak += 1
              setHint('Tekshirilmoqda...')
              if (streak >= CONFIRMATIONS) {
                onVerified()
                return
              }
            } else {
              streak = 0
              setHint("Yuz mos kelmadi. Faqat o'z yuzingiz bilan davom eting.")
            }
          } catch {
            // a single failed frame is not fatal
          }
          timer = setTimeout(scan, SCAN_INTERVAL_MS)
        }
        scan()
      } catch (reason) {
        if (!active) return
        setFailed(true)
        setHint(
          reason?.name === 'NotAllowedError'
            ? 'Kameraga ruxsat berilmadi. Manzil satridagi kamera belgisidan ruxsat bering.'
            : reason?.name === 'NotFoundError'
              ? 'Kamera topilmadi.'
              : reason?.message || "Kamerani yoki yuz modelini yuklab bo'lmadi (internet kerak).",
        )
      }
    }

    run()
    return () => {
      active = false
      clearTimeout(timer)
      stopCamera(stream)
    }
  }, [workerId, onVerified])

  return (
    <div className="space-y-4">
      <div className="relative aspect-[4/3] overflow-hidden rounded-box bg-neutral">
        <video ref={videoRef} muted playsInline className="size-full -scale-x-100 object-cover" />
        {failed && (
          <div className="absolute inset-0 grid place-items-center p-6 text-center text-neutral-content/60">
            <FiCamera className="size-10" />
          </div>
        )}
      </div>
      <p
        role="status"
        className={`rounded-field px-3 py-2.5 text-center text-xs font-semibold ${
          failed ? 'border border-error/20 bg-error/10 text-error' : 'bg-base-200 text-base-content/60'
        }`}
      >
        {hint}
      </p>
      {onCancel && (
        <button type="button" onClick={onCancel} className="btn btn-ghost btn-sm w-full">
          Bekor qilish
        </button>
      )}
    </div>
  )
}
