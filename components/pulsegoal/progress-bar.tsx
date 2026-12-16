interface ProgressBarProps {
  value: number
  label: string
  showThumb?: boolean
  className?: string
}

export function ProgressBar({ value, label, showThumb = false, className = 'h-2' }: ProgressBarProps) {
  return (
    <div
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={value}
      className={`progress-track-recessed relative flex-1 rounded-full ${className}`}
    >
      <div className="progress-fill-orange h-full rounded-full transition-all duration-300" style={{ width: `${value}%` }} />
      {showThumb && (
        <div
          aria-hidden="true"
          className="progress-thumb-orange absolute top-1/2 h-5 w-5 -translate-x-1/2 -translate-y-1/2 rounded-full transition-all duration-300"
          style={{ left: `${value}%` }}
        />
      )}
    </div>
  )
}
