import { ratingLabel, ratingTone } from '@/utils/formatters'

const scores = Array.from({ length: 10 }, (_, index) => index + 1)

export default function RatingInput({ value, onChange }) {
  return (
    <div>
      <div className="flex items-center justify-between gap-3">
        <p className="text-[10px] font-extrabold uppercase tracking-[0.18em] text-base-content/40">
          Ta'm bahosi · 10 ballik
        </p>
        <span
          className={`rounded-full px-2.5 py-1 text-[10px] font-extrabold ${ratingTone(
            value,
          )}`}
        >
          {value != null ? `${value}/10 · ${ratingLabel(value)}` : 'Baholanmagan'}
        </span>
      </div>

      <div className="mt-2 grid grid-cols-10 gap-1">
        {scores.map((score) => {
          const active = value != null && score <= value

          return (
            <button
              key={score}
              type="button"
              onClick={() => onChange(score)}
              aria-label={`${score} ball`}
              className={`grid h-8 place-items-center rounded-lg text-[11px] font-extrabold transition ${
                active
                  ? 'bg-primary text-primary-content shadow-sm'
                  : 'bg-base-200 text-base-content/45 hover:bg-primary/15 hover:text-primary'
              }`}
            >
              {score}
            </button>
          )
        })}
      </div>

      <div className="mt-1 flex justify-between text-[9px] font-semibold text-base-content/30">
        <span>Past</span>
        <span>A'lo</span>
      </div>
    </div>
  )
}
