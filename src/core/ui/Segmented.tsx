import { useId } from 'react'

type Props<T extends string> = {
  label: string
  hideLabel?: boolean
  value: T
  options: { value: T; label: string }[]
  onChange: (value: T) => void
}

export default function Segmented<T extends string>({ label, hideLabel, value, options, onChange }: Props<T>) {
  const name = useId()
  return (
    <fieldset>
      <legend className={hideLabel ? 'sr-only' : 'mb-1.5 font-medium'}>{label}</legend>
      <div className="flex rounded-full border border-outline p-1">
        {options.map((option) => (
          <label key={option.value} className="flex-1 cursor-pointer">
            <input
              type="radio"
              name={name}
              checked={option.value === value}
              onChange={() => onChange(option.value)}
              className="peer sr-only"
            />
            <span className="flex min-h-10 items-center justify-center rounded-full px-3 text-center font-medium peer-checked:bg-lime peer-checked:text-lime-foreground peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-primary">
              {option.label}
            </span>
          </label>
        ))}
      </div>
    </fieldset>
  )
}
