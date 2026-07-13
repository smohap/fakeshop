import '@testing-library/jest-dom/vitest'

// jsdom does not provide a usable localStorage for opaque origins; polyfill one.
if (typeof globalThis.localStorage === 'undefined') {
  let store: Record<string, string> = {}
  const mock: Storage = {
    getItem: (k) => (k in store ? store[k] : null),
    setItem: (k, v) => {
      store[k] = String(v)
    },
    removeItem: (k) => {
      delete store[k]
    },
    clear: () => {
      store = {}
    },
    key: (i) => Object.keys(store)[i] ?? null,
    get length() {
      return Object.keys(store).length
    },
  }
  Object.defineProperty(globalThis, 'localStorage', { value: mock, writable: true })
}
