interface ProgressBarProps {
  value: number
  label: string
  showThumb?: boolean
  className?: string
  accentColor?: string
}

export function ProgressBar({ value, label, showThumb = false, className = 'h-2', accentColor }: ProgressBarProps) {
  return (
    <div
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={value}
      className={`progress-track-recessed relative flex-1 rounded-full ${className}`}
    >
      <div
        className={`${accentColor ? '' : 'progress-fill-orange'} h-full rounded-full transition-all duration-300`}
        style={{
          width: `${value}%`,
          ...(accentColor ? { backgroundColor: accentColor, boxShadow: `0 0 6px ${accentColor}66` } : {}),
        }}
      />
      {showThumb && (
        <div
          aria-hidden="true"
          className={`${accentColor ? '' : 'progress-thumb-orange'} absolute top-1/2 h-5 w-5 -translate-x-1/2 -translate-y-1/2 rounded-full transition-all duration-300`}
          style={{
            left: `${value}%`,
            ...(accentColor ? { background: `radial-gradient(circle, var(--color-surface) 38%, ${accentColor} 44%, ${accentColor} 100%)` } : {}),
          }}
        />
      )}
    </div>
  )
}
