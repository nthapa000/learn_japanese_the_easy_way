// a plain bar. The words next to it say the same, so it needs no name of its own when inside a label
export function Meter({ value, max }: { value: number; max: number }) {
  return (
    <progress
      className="h-3 w-full appearance-none overflow-hidden rounded-full bg-soft [&::-moz-progress-bar]:bg-main [&::-webkit-progress-bar]:bg-soft [&::-webkit-progress-value]:bg-main"
      value={value}
      max={max}
    />
  )
}
