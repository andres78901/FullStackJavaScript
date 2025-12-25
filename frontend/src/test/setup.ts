import { expect, afterEach, vi } from 'vitest'
import { cleanup } from '@testing-library/react'
import '@testing-library/jest-dom/vitest'

// Mock de window.scrollTo para jsdom
Object.defineProperty(window, 'scrollTo', {
  value: vi.fn(),
  writable: true,
})

// Limpia después de cada test
afterEach(() => {
  cleanup()
})
