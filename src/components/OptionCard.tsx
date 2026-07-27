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
      className={`flex h-16 w-full items-center justify-between rounded-xl border px-5 text-left text-[15px] font-medium transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-500 ${
        selected
          ? 'border-brand-500 bg-brand-500 text-white'
          : 'border-gray-200 bg-white text-gray-700 hover:border-brand-300'
      }`}
    >
      <span>{text}</span>
      {selected && (
        <svg aria-hidden="true" viewBox="0 0 20 20" className="h-5 w-5 shrink-0 fill-white">
          <path d="M7.629 13.233 4.396 10l-1.13 1.13 4.363 4.363 8.5-8.5-1.13-1.13z" />
        </svg>
      )}
    </button>
  )
}
