import { renderHook, waitFor } from '@testing-library/react'
import { describe, it, expect, vi, beforeEach } from 'vitest'
import { useGet } from './useGet'

describe('useGet', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('should fetch data successfully', async () => {
    const mockData = { id: '1', name: 'Test' }
    ;(global.fetch as any).mockResolvedValue({
      ok: true,
      json: async () => mockData,
    })

    const { result } = renderHook(() => useGet<{id: string, name: string}>('/test'))

    expect(result.current.loading).toBe(true)

    await waitFor(() => expect(result.current.loading).toBe(false))

    expect(result.current.data).toEqual(mockData)
    expect(result.current.error).toBe(null)
  })

  it('should handle errors', async () => {
    ;(global.fetch as any).mockResolvedValue({
      ok: false,
      json: async () => ({ detail: 'Not Found' }),
    })

    const { result } = renderHook(() => useGet('/test'))

    await waitFor(() => expect(result.current.loading).toBe(false))

    expect(result.current.data).toBe(null)
    expect(result.current.error).toBe('Not Found')
  })
})
