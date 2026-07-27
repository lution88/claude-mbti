interface ToastProps {
  message: string | null
}

export default function Toast({ message }: ToastProps) {
  return (
    <div
      className={`pointer-events-none absolute inset-x-0 bottom-24 z-50 flex justify-center px-4 transition-opacity duration-300 ${
        message ? 'opacity-100' : 'opacity-0'
      }`}
      aria-live="polite"
    >
      {message && (
        <div className="rounded-full bg-gray-900/90 px-4 py-2 text-sm text-white shadow-lg">{message}</div>
      )}
    </div>
  )
}
