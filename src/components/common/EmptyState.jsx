import { FiInbox } from 'react-icons/fi'

export default function EmptyState({
  icon: Icon = FiInbox,
  title,
  description,
  action,
  className = '',
}) {
  return (
    <div
      className={`surface flex flex-col items-center justify-center gap-3 px-6 py-14 text-center ${className}`}
    >
      <div className="grid size-14 place-items-center rounded-2xl bg-base-200 text-base-content/40">
        <Icon className="size-6" />
      </div>
      <div>
        <h3 className="text-base font-extrabold">{title}</h3>
        {description && (
          <p className="mx-auto mt-1 max-w-sm text-sm text-base-content/50">
            {description}
          </p>
        )}
      </div>
      {action && <div className="mt-2">{action}</div>}
    </div>
  )
}
