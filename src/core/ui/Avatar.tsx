import Icon, { type IconName } from './Icon'

const TONES = [
  'bg-[#D8F36A] text-[#12302C]',
  'bg-[#FFD0DC] text-[#6A1030]',
  'bg-[#BFE6F5] text-[#0B3E55]',
  'bg-[#FFDDB0] text-[#5A3200]',
  'bg-[#DDD5FB] text-[#3A2380]'
]

/** Coloured circle in front of a row. The same seed keeps the same colour, here and in the app. */
export default function Avatar({ icon, seed }: { icon: IconName; seed: number }) {
  return (
    <span className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-full ${TONES[Math.abs(seed) % TONES.length]}`}>
      <Icon name={icon} className="h-6 w-6" />
    </span>
  )
}
