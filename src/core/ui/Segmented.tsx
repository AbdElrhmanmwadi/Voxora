import { useId } from 'react'

type Props<T extends string> = {
  label: string
  value: T
  options: { value: T; label: string }[]
  onChange: (value: T) => void
}

export default function Segmented<T extends string>({ label, value, options, onChange }: Props<T>) {
  const name = useId()
  return (
    <fieldset>
      <legend className="mb-1.5 font-display font-semibold">{label}</legend>
      <div className="flex rounded-md border border-input p-1">
        {options.map((option) => (
          <label key={option.value} className="flex-1 cursor-pointer">
            <input
              type="radio"
              name={name}
              checked={option.value === value}
              onChange={() => onChange(option.value)}
              className="peer sr-only"
            />
            <span className="flex min-h-9 items-center justify-center rounded px-3 text-center font-medium text-muted-foreground peer-checked:bg-primary/10 peer-checked:font-semibold peer-checked:text-primary-text peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-primary">
              {option.label}
            </span>
          </label>
        ))}
      </div>
    </fieldset>
  )
}
