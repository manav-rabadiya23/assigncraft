import { vi, expect, beforeAll, afterAll } from 'vitest'

global.expect = expect

if (typeof window !== 'undefined') {

  // Mock localStorage
  const localStorageMock = {
    getItem: vi.fn(),
    setItem: vi.fn(),
    removeItem: vi.fn(),
    clear: vi.fn(),
  }
  Object.defineProperty(window, 'localStorage', { value: localStorageMock })

  // Mock crypto.randomUUID
  Object.defineProperty(global, 'crypto', {
    value: {
      randomUUID: () => 'test-uuid-' + Math.random().toString(36).slice(2),
    },
  })

  // Mock matchMedia
  Object.defineProperty(window, 'matchMedia', {
    value: vi.fn().mockImplementation(query => ({
      matches: false,
      media: query,
      onchange: null,
      addListener: vi.fn(),
      removeListener: vi.fn(),
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      dispatchEvent: vi.fn(),
    })),
  })

  // Mock ResizeObserver
  global.ResizeObserver = vi.fn().mockImplementation(() => ({
    observe: vi.fn(),
    unobserve: vi.fn(),
    disconnect: vi.fn(),
  }))

  // Mock scrollIntoView
  Element.prototype.scrollIntoView = vi.fn()

  // Import jest-dom after global.expect is set
  import('@testing-library/jest-dom')

  // Suppress console.error in tests (optional)
  const originalError = console.error
  beforeAll(() => {
    console.error = (...args) => {
      if (args[0]?.includes?.('Warning: ReactDOM.render is no longer supported')) return
      originalError.call(console, ...args)
    }
  })
  afterAll(() => {
    console.error = originalError
  })
}
