export default function Logo({ subtitle = 'Cooker panel', inverse = false }) {
  return (
    <div className="flex items-center gap-2.5">
      <div className="grid size-10 shrink-0 place-items-center rounded-xl bg-gradient-to-br from-primary to-orange-800 text-primary-content shadow-sm">
        <span className="text-lg font-extrabold">C</span>
      </div>
      <div className="leading-none">
        <p
          className={`text-base font-extrabold tracking-tight ${
            inverse ? 'text-white' : ''
          }`}
        >
          Sedap
        </p>
        {subtitle && (
          <p
            className={`mt-1 text-[10px] font-bold uppercase tracking-[0.22em] ${
              inverse ? 'text-white/55' : 'text-base-content/45'
            }`}
          >
            {subtitle}
          </p>
        )}
      </div>
    </div>
  )
}
