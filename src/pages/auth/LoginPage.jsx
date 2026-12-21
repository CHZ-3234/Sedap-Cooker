import { useEffect, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { useLocation, useNavigate } from 'react-router-dom'
import { toast } from 'react-toastify'
import {
  FiArrowRight,
  FiCheckCircle,
  FiEye,
  FiEyeOff,
  FiLock,
  FiMail,
  FiShield,
  FiXCircle,
} from 'react-icons/fi'
import Logo from '@/components/common/Logo'
import { clearError, loginCook, selectAuth } from '@/features/auth/authSlice'

const DEMO_CREDENTIALS = {
  email: 'cooker1@sedap.uz',
  password: 'cooker123',
}

const features = [
  'Buyurtmalar oqimini boshqarish',
  "Tayyor taomlarni 10 ballik baholash",
  'Filial oshxonasi statistikasi',
]

export default function LoginPage() {
  const dispatch = useDispatch()
  const navigate = useNavigate()
  const location = useLocation()
  const { status, error } = useSelector(selectAuth)

  const [form, setForm] = useState({ email: '', password: '' })
  const [showPassword, setShowPassword] = useState(false)

  const loading = status === 'loading'
  const from = location.state?.from || '/'

  useEffect(() => {
    return () => {
      dispatch(clearError())
    }
  }, [dispatch])

  const handleChange = (event) => {
    const { name, value } = event.target
    if (error) dispatch(clearError())
    setForm((previous) => ({ ...previous, [name]: value }))
  }

  const fillDemo = () => {
    setForm(DEMO_CREDENTIALS)
    dispatch(clearError())
  }

  const handleSubmit = async (event) => {
    event.preventDefault()

    try {
      const result = await dispatch(loginCook(form)).unwrap()
      toast.success(
        `Xush kelibsiz, ${result.user.fullName.split(' ')[0]}!`,
      )
      navigate(from, { replace: true })
    } catch (message) {
      toast.error(message)
    }
  }

  return (
    <main className="min-h-screen bg-base-100 lg:grid lg:grid-cols-[1.05fr_1fr]">
      <section className="relative hidden overflow-hidden bg-neutral p-10 text-neutral-content lg:flex lg:flex-col lg:justify-between xl:p-14">
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-[radial-gradient(circle_at_15%_15%,rgba(234,88,12,0.5),transparent_45%),radial-gradient(circle_at_85%_85%,rgba(245,158,11,0.3),transparent_45%)]"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 opacity-[0.06]"
          style={{
            backgroundImage:
              'linear-gradient(to right, #fff 1px, transparent 1px), linear-gradient(to bottom, #fff 1px, transparent 1px)',
            backgroundSize: '48px 48px',
          }}
        />

        <div className="relative">
          <Logo inverse />
        </div>

        <div className="relative max-w-lg">
          <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1.5 text-[11px] font-bold uppercase tracking-[0.18em] text-white/70">
            <span className="size-1.5 rounded-full bg-orange-400" />
            Oshxona paneli
          </span>

          <h1 className="mt-5 text-4xl font-extrabold leading-[1.08] tracking-tight text-white xl:text-5xl">
            Oshxona ritmida —
            <br />
            <span className="text-orange-300">mukammal ta'm.</span>
          </h1>

          <p className="mt-4 max-w-md text-sm leading-relaxed text-white/60">
            Buyurtmalarni bosqichma-bosqich yuritib, tayyor taomlarni 10 ballik
            tizimda baholang va oshxona samaradorligini kuzatib boring.
          </p>

          <ul className="mt-8 space-y-3">
            {features.map((feature) => (
              <li
                key={feature}
                className="flex items-center gap-2.5 text-sm font-semibold text-white/75"
              >
                <FiCheckCircle className="size-4 shrink-0 text-orange-300" />
                {feature}
              </li>
            ))}
          </ul>
        </div>

        <div className="relative flex items-center gap-2 text-[11px] font-semibold text-white/35">
          <FiShield className="size-3.5" />
          Ma'lumotlar himoyalangan · Sedap POS 2026
        </div>
      </section>

      <section className="flex min-h-screen flex-col justify-center px-5 py-10 sm:px-8 lg:min-h-0 lg:px-12 xl:px-20">
        <div className="mx-auto w-full max-w-md animate-soft-rise">
          <div className="mb-8 lg:hidden">
            <Logo />
          </div>

          <p className="text-[11px] font-extrabold uppercase tracking-[0.22em] text-primary">
            Oshpaz kirishi
          </p>
          <h2 className="mt-2 text-3xl font-extrabold tracking-tight">
            Xush kelibsiz
          </h2>
          <p className="mt-2 text-sm text-base-content/55">
            Davom etish uchun oshpaz hisobingiz bilan tizimga kiring.
          </p>

          <form onSubmit={handleSubmit} className="mt-8 space-y-4">
            <div>
              <label
                htmlFor="email"
                className="mb-1.5 block text-xs font-bold text-base-content/60"
              >
                Email
              </label>
              <label className="input flex w-full items-center gap-2.5">
                <FiMail className="size-4 shrink-0 text-base-content/35" />
                <input
                  id="email"
                  name="email"
                  type="email"
                  value={form.email}
                  onChange={handleChange}
                  placeholder="cooker1@sedap.uz"
                  autoComplete="email"
                  className="grow text-sm"
                  required
                />
              </label>
            </div>

            <div>
              <label
                htmlFor="password"
                className="mb-1.5 block text-xs font-bold text-base-content/60"
              >
                Parol
              </label>
              <label className="input flex w-full items-center gap-2.5 pr-1.5">
                <FiLock className="size-4 shrink-0 text-base-content/35" />
                <input
                  id="password"
                  name="password"
                  type={showPassword ? 'text' : 'password'}
                  value={form.password}
                  onChange={handleChange}
                  placeholder="••••••••"
                  autoComplete="current-password"
                  className="grow text-sm"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((visible) => !visible)}
                  className="btn btn-circle btn-ghost btn-xs text-base-content/40"
                  aria-label={
                    showPassword ? 'Parolni yashirish' : "Parolni ko'rsatish"
                  }
                >
                  {showPassword ? (
                    <FiEyeOff className="size-4" />
                  ) : (
                    <FiEye className="size-4" />
                  )}
                </button>
              </label>
            </div>

            {error && (
              <div
                role="alert"
                className="flex items-start gap-2 rounded-field border border-error/20 bg-error/10 px-3 py-2.5 text-xs font-semibold text-error"
              >
                <FiXCircle className="mt-0.5 size-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="btn btn-primary btn-lg w-full gap-2"
            >
              {loading ? (
                <>
                  <span className="loading loading-spinner loading-sm" />
                  Kirish...
                </>
              ) : (
                <>
                  Kirish
                  <FiArrowRight className="size-4" />
                </>
              )}
            </button>
          </form>

          <div className="mt-6 rounded-field border border-dashed border-base-300 bg-base-200/60 p-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-[10px] font-extrabold uppercase tracking-[0.18em] text-base-content/40">
                  Demo hisob
                </p>
                <p className="mt-1.5 font-mono text-xs font-semibold">
                  {DEMO_CREDENTIALS.email}
                </p>
                <p className="font-mono text-xs font-semibold">
                  {DEMO_CREDENTIALS.password}
                </p>
              </div>
              <button
                type="button"
                onClick={fillDemo}
                className="btn btn-sm border border-base-300 bg-base-100"
              >
                To'ldirish
              </button>
            </div>
          </div>

          <p className="mt-6 text-center text-xs leading-relaxed text-base-content/45">
            Hisobingiz yo'qmi? Ro'yxatdan o'tish faqat{' '}
            <span className="font-bold text-base-content/70">
              Owner panelida
            </span>{' '}
            amalga oshiriladi.
          </p>
        </div>
      </section>
    </main>
  )
}
