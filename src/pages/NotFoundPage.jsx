import { Link } from 'react-router-dom'
import { FiArrowLeft, FiCompass } from 'react-icons/fi'
import Logo from '@/components/common/Logo'

export default function NotFoundPage() {
  return (
    <main className="grid min-h-screen place-items-center bg-base-200 px-5 py-10">
      <div className="surface w-full max-w-md animate-soft-rise p-8 text-center">
        <div className="mb-6 flex justify-center">
          <Logo />
        </div>

        <p className="text-6xl font-extrabold tracking-tight text-primary">
          404
        </p>
        <h1 className="mt-3 text-xl font-extrabold">Sahifa topilmadi</h1>
        <p className="mx-auto mt-2 max-w-xs text-sm leading-relaxed text-base-content/50">
          Siz izlagan sahifa mavjud emas yoki manzili o'zgargan bo'lishi
          mumkin.
        </p>

        <div className="mt-6 flex flex-col justify-center gap-2 sm:flex-row">
          <Link to="/" className="btn btn-primary btn-sm gap-2">
            <FiCompass className="size-4" />
            Buyurtmalarga o'tish
          </Link>
          <Link to="/login" className="btn btn-ghost btn-sm gap-2">
            <FiArrowLeft className="size-4" />
            Kirish sahifasi
          </Link>
        </div>
      </div>
    </main>
  )
}
