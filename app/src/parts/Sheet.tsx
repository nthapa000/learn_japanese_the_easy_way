import { useEffect, useRef, type ReactNode } from 'react'

// a panel from the bottom. The browser's own dialog keeps focus and the Escape key right
export function Sheet({
  open,
  onClose,
  title,
  children,
}: {
  open: boolean
  onClose: () => void
  title: string
  children: ReactNode
}) {
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const d = ref.current
    if (!d) return
    if (open && !d.open) d.showModal()
    if (!open && d.open) d.close()
  }, [open])
  return (
    <dialog
      ref={ref}
      aria-label={title}
      // not the close of a sheet inside this one
      onClose={(e) => e.target === e.currentTarget && onClose()}
      // closed by the dialog itself, which puts the keyboard back where it was. onClose follows
      onClick={(e) => e.target === ref.current && ref.current?.close()}
      className="rise mx-auto mt-auto mb-0 w-full max-w-xl rounded-t-3xl bg-card p-0 text-ink backdrop:bg-[#1d1a4b99]"
    >
      <div className="flex max-h-[85dvh] flex-col gap-4 overflow-y-auto p-5 pb-8">
        <h2>{title}</h2>
        {children}
      </div>
    </dialog>
  )
}
