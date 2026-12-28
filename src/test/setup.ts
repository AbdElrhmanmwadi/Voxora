import { beforeEach, vi } from 'vitest'

// The tests run in Node, which has no browser storage or window.
function memoryStorage(): Storage {
  const items = new Map<string, string>()
  return {
    getItem: (key) => items.get(key) ?? null,
    setItem: (key, value) => void items.set(key, String(value)),
    removeItem: (key) => void items.delete(key),
    clear: () => items.clear(),
    key: (index) => [...items.keys()][index] ?? null,
    get length() {
      return items.size
    }
  }
}

vi.stubGlobal('window', new EventTarget())
vi.stubGlobal('localStorage', memoryStorage())
vi.stubGlobal('sessionStorage', memoryStorage())

beforeEach(() => {
  localStorage.clear()
  sessionStorage.clear()
})
