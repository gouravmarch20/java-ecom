interface Props {
  value: number
  max?: number
  interactive?: boolean
  onChange?: (val: number) => void
}

export default function StarRating({ value, max = 5, interactive = false, onChange }: Props) {
  return (
    <div className="flex gap-0.5">
      {Array.from({ length: max }).map((_, i) => {
        const filled = i < Math.round(value)
        return (
          <span
            key={i}
            onClick={() => interactive && onChange?.(i + 1)}
            className={`text-xl ${filled ? 'text-yellow-400' : 'text-gray-300'} ${interactive ? 'cursor-pointer hover:text-yellow-500' : ''}`}
          >
            ★
          </span>
        )
      })}
    </div>
  )
}
