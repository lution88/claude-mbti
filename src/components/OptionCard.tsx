interface OptionCardProps {
  text: string
  selected: boolean
  onClick: () => void
}

export default function OptionCard({ text, selected, onClick }: OptionCardProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={selected}
      className="flex w-full items-center justify-between gap-4 border-b border-line py-5 text-left transition-colors duration-150 hover:bg-ink/[0.03] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ink"
    >
      <span
        className={`box-decoration-clone text-lg font-bold leading-snug text-ink ${
          selected ? 'bg-accent px-1' : ''
        }`}
      >
        {text}
      </span>
      {selected && (
        <svg aria-hidden="true" viewBox="0 0 20 20" className="h-5 w-5 shrink-0 fill-ink">
          <path d="M7.629 13.233 4.396 10l-1.13 1.13 4.363 4.363 8.5-8.5-1.13-1.13z" />
        </svg>
      )}
    </button>
  )
}
