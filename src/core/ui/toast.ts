import { create } from 'zustand'

interface Toast {
  id: number
  variant: 'success' | 'error'
  /** Translation key or ready text. */
  text: string
}

interface ToastState {
  toasts: Toast[]
  dismiss: (id: number) => void
}

const AUTO_DISMISS_MS = 5000
let count = 0

export const useToastStore = create<ToastState>((set) => ({
  toasts: [],
  dismiss: (id) => set((state) => ({ toasts: state.toasts.filter((toast) => toast.id !== id) }))
}))

function push(variant: Toast['variant'], text: string) {
  const id = (count += 1)
  useToastStore.setState((state) => ({ toasts: [...state.toasts, { id, variant, text }] }))
  setTimeout(() => useToastStore.getState().dismiss(id), AUTO_DISMISS_MS)
}

export const toast = {
  success: (text: string) => push('success', text),
  error: (text: string) => push('error', text)
}
