import { useEffect, useRef } from 'react'
import { toast } from 'react-toastify'

// "Telegram"ga o'xshash jarangdor signal (baland, qisqa "ding").
// Yangi buyurtma: 2 marta takrorlanadi.
const NEW_ORDER_CHIME = [
  { freq: 1318.5, dur: 0.07, vol: 1.0 }, // E6
  { freq: 1760.0, dur: 0.38, vol: 1.0 }, // A6 (jarangdor "ding")
]

// Kechikkan buyurtma: pastroq, lekin baribir baland va sezilarli.
const OVERDUE_CHIME = [
  { freq: 880.0, dur: 0.1, vol: 1.0 },
  { freq: 1174.66, dur: 0.35, vol: 1.0 },
  { freq: 880.0, dur: 0.1, vol: 1.0 },
  { freq: 1174.66, dur: 0.35, vol: 1.0 },
]

const NEW_ORDER_REPEAT = 2
const OVERDUE_REPEAT = 2
const NOTE_GAP = 0.04
const SEQUENCE_GAP = 0.28
const MASTER_VOLUME = 1.0 // maksimal darajada jarangdor

const OVERDUE_NEW_MINUTES = 10
const OVERDUE_COOKING_MINUTES = 12

let audioCtx
let audioUnlocked = false

function getAudioContext() {
  if (typeof window === 'undefined') return null
  const Ctx = window.AudioContext || window.webkitAudioContext
  if (!Ctx) return null
  if (!audioCtx || audioCtx.state === 'closed') {
    audioCtx = new Ctx()
  }
  return audioCtx
}

async function ensureAudio() {
  const ctx = getAudioContext()
  if (!ctx) return null
  try {
    if (ctx.state === 'suspended') {
      await ctx.resume()
    }
  } catch {
    return null
  }
  return ctx.state === 'running' ? ctx : null
}

function unlockAudio() {
  if (audioUnlocked) return
  const ctx = getAudioContext()
  if (!ctx) return
  if (ctx.state === 'suspended') {
    ctx
      .resume()
      .then(() => {
        if (ctx.state === 'running') audioUnlocked = true
      })
      .catch(() => {})
  } else if (ctx.state === 'running') {
    audioUnlocked = true
  }
}

async function playChime(chime, repeat = 1) {
  const ctx = await ensureAudio()
  if (!ctx) return

  let t = ctx.currentTime + 0.02

  for (let r = 0; r < repeat; r += 1) {
    for (const note of chime) {
      // Asosiy ton (jarangdor sine)
      const osc = ctx.createOscillator()
      const gain = ctx.createGain()
      osc.type = 'sine'
      osc.frequency.setValueAtTime(note.freq, t)

      // Yumshoq harmonika (jarangdorlik/qo'ng'iroq effekti)
      const osc2 = ctx.createOscillator()
      const gain2 = ctx.createGain()
      osc2.type = 'sine'
      osc2.frequency.setValueAtTime(note.freq * 2.01, t)

      const peak = Math.min(1, note.vol * MASTER_VOLUME)
      const peak2 = peak * 0.25

      gain.gain.setValueAtTime(0.0001, t)
      gain.gain.linearRampToValueAtTime(peak, t + 0.008)
      gain.gain.exponentialRampToValueAtTime(0.0001, t + note.dur)

      gain2.gain.setValueAtTime(0.0001, t)
      gain2.gain.linearRampToValueAtTime(peak2, t + 0.008)
      gain2.gain.exponentialRampToValueAtTime(0.0001, t + note.dur * 0.7)

      osc.connect(gain)
      osc2.connect(gain2)
      gain.connect(ctx.destination)
      gain2.connect(ctx.destination)

      osc.start(t)
      osc2.start(t)
      osc.stop(t + note.dur + 0.03)
      osc2.stop(t + note.dur + 0.03)

      t += note.dur + NOTE_GAP
    }
    t += SEQUENCE_GAP
  }
}

function canUseBrowserNotifications() {
  return typeof window !== 'undefined' && 'Notification' in window
}

function showBrowserNotification(title, body, tag) {
  if (!canUseBrowserNotifications()) return
  if (Notification.permission !== 'granted') return

  try {
    const notification = new Notification(title, {
      body,
      tag,
      renotify: false,
      silent: true, // ovozni o'zimiz chalib foydalanyapmiz
    })
    setTimeout(() => notification.close(), 8000)
  } catch {
    // Some browsers/environments block Notification constructor.
  }
}

function minutesSince(isoString) {
  if (!isoString) return 0
  const ms = Date.now() - new Date(isoString).getTime()
  if (!Number.isFinite(ms) || ms < 0) return 0
  return ms / 60000
}

function orderLabel(order) {
  if (order.type === 'dine-in' && order.table) return `Stol ${order.table}`
  if (order.type === 'delivery') return 'Yetkazib berish'
  return 'Olib ketish'
}

export function useOrderAlerts(orders, status) {
  const knownNewIdsRef = useRef(new Set())
  const overdueNotifiedRef = useRef(new Map()) // key -> timestamp
  const initializedRef = useRef(false)

  // Brauzer autoplay siyosati: birinchi foydalanuvchi harakatida audio'ni ochamiz.
  useEffect(() => {
    const handler = () => unlockAudio()
    window.addEventListener('pointerdown', handler, { passive: true })
    window.addEventListener('keydown', handler)
    window.addEventListener('touchstart', handler, { passive: true })
    // Bir marta urinib ko'ramiz (ba'zi holatlarda allaqachon ruxsat bo'ladi).
    unlockAudio()
    return () => {
      window.removeEventListener('pointerdown', handler)
      window.removeEventListener('keydown', handler)
      window.removeEventListener('touchstart', handler)
    }
  }, [])

  useEffect(() => {
    if (!canUseBrowserNotifications()) return
    if (Notification.permission === 'default') {
      // Request politely; browsers may ignore without gesture.
      Notification.requestPermission().catch(() => {})
    }
  }, [])

  useEffect(() => {
    if (status !== 'succeeded') return

    const newOrders = orders.filter((order) => order.status === 'new')
    const currentNewIds = new Set(newOrders.map((order) => String(order.id)))

    // Birinchi muvaffaqiyatli yuklashda bazani olamiz (eski buyurtmalar uchun spam bo'lmasin).
    if (!initializedRef.current) {
      knownNewIdsRef.current = currentNewIds
      initializedRef.current = true
      return
    }

    const arrived = newOrders.filter(
      (order) => !knownNewIdsRef.current.has(String(order.id)),
    )

    if (arrived.length > 0) {
      void playChime(NEW_ORDER_CHIME, NEW_ORDER_REPEAT)

      const count = arrived.length
      const title =
        count === 1 ? 'Yangi buyurtma keldi' : `${count} ta yangi buyurtma`
      const body =
        count === 1
          ? `#${arrived[0].id} · ${orderLabel(arrived[0])}`
          : arrived
              .slice(0, 3)
              .map((order) => `#${order.id}`)
              .join(', ')

      toast.info(`${title}: ${body}`, { icon: '🔔', autoClose: 5000 })
      showBrowserNotification(title, body, 'sedap-cooker-new-orders')
    }

    knownNewIdsRef.current = currentNewIds
  }, [orders, status])

  useEffect(() => {
    if (status !== 'succeeded') return

    const now = Date.now()
    const notifyOverdue = (order, kind, minutes, limit) => {
      const key = `${kind}:${order.id}`
      const last = overdueNotifiedRef.current.get(key)
      // Har 5 daqiqada ko'pi bilan 1 marta qayta ogohlantiramiz.
      if (last && now - last < 5 * 60 * 1000) return

      overdueNotifiedRef.current.set(key, now)
      void playChime(OVERDUE_CHIME, OVERDUE_REPEAT)

      const wholeMinutes = Math.floor(minutes)
      const title = 'Buyurtma kechikmoqda'
      const body = `#${order.id} · ${orderLabel(order)} · ${wholeMinutes} daqiqa (${limit} daqiqadan oshdi)`

      toast.warn(body, { icon: '⏰', autoClose: 6000 })
      showBrowserNotification(title, body, `sedap-cooker-overdue-${key}`)
    }

    for (const order of orders) {
      if (order.status === 'new') {
        const mins = minutesSince(order.createdAt)
        if (mins >= OVERDUE_NEW_MINUTES) {
          notifyOverdue(order, 'new', mins, OVERDUE_NEW_MINUTES)
        }
      }

      if (order.status === 'cooking') {
        const mins = minutesSince(order.startedAt || order.createdAt)
        if (mins >= OVERDUE_COOKING_MINUTES) {
          notifyOverdue(order, 'cooking', mins, OVERDUE_COOKING_MINUTES)
        }
      }
    }
  }, [orders, status])
}
