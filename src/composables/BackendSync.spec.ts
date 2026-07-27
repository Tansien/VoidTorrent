import { createPinia, defineStore, setActivePinia } from 'pinia'
import { useBackendSync } from './BackendSync'
import { backend } from '@/services/backend'

describe('backend sync', () => {
  afterEach(() => vi.restoreAllMocks())

  it('returns loaded migration state and retries failed saves', async () => {
    setActivePinia(createPinia())
    const store = defineStore('backend-sync-test', {
      state: () => ({
        theme: 'local',
        veilThemeVersion: 1,
      }),
    })()
    const legacyState = { theme: 'legacy' }
    vi.spyOn(backend, 'get').mockResolvedValue(JSON.stringify(legacyState))
    const set = vi.spyOn(backend, 'set').mockResolvedValueOnce(false).mockResolvedValueOnce(true)
    const sync = useBackendSync(store, 'settings')

    await expect(sync.loadState()).resolves.toEqual(legacyState)
    expect(store.theme).toBe('legacy')

    store.theme = 'dark'
    await expect(sync.saveState()).resolves.toBe(false)
    await expect(sync.saveState()).resolves.toBe(true)
    expect(set).toHaveBeenCalledTimes(2)
  })

  it('seeds an empty backend without writing an unchanged state twice', async () => {
    setActivePinia(createPinia())
    const store = defineStore('backend-sync-empty-test', {
      state: () => ({ theme: 'dark' }),
    })()
    vi.spyOn(backend, 'get').mockResolvedValue('')
    const set = vi.spyOn(backend, 'set').mockResolvedValue(true)
    const sync = useBackendSync(store, 'settings')

    await expect(sync.loadState()).resolves.toBeUndefined()
    await expect(sync.saveState()).resolves.toBe(true)
    expect(set).toHaveBeenCalledOnce()
  })
})
