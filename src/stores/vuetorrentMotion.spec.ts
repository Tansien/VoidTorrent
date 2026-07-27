import { mount } from '@vue/test-utils'
import { createPinia } from 'pinia'
import { defineComponent, nextTick } from 'vue'
import { useVueTorrentStore } from './vuetorrent'
import i18n from '@/plugins/i18n'
import vuetify from '@/plugins/vuetify'

function mockMotionPreference(reduce: boolean) {
  vi.stubGlobal(
    'matchMedia',
    vi.fn((query: string) => ({
      matches: reduce && query === '(prefers-reduced-motion: reduce)',
      media: query,
      onchange: null,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      dispatchEvent: vi.fn(),
    }))
  )
}

function mountStore() {
  let store!: ReturnType<typeof useVueTorrentStore>
  const wrapper = mount(
    defineComponent({
      setup() {
        store = useVueTorrentStore()
        return () => null
      },
    }),
    { global: { plugins: [createPinia(), i18n, vuetify] } }
  )
  return { store, wrapper }
}

describe('reduced motion', () => {
  afterEach(() => vi.unstubAllGlobals())

  it('honors both the user setting and the system preference', async () => {
    mockMotionPreference(false)
    const first = mountStore()
    expect(first.store.shouldReduceMotion).toBe(false)
    expect(first.store.keepDefaultTransitions).toBe(true)

    first.store.reduceMotion = true
    await nextTick()
    expect(first.store.shouldReduceMotion).toBe(true)
    expect(first.store.keepDefaultTransitions).toBe(false)
    first.wrapper.unmount()

    mockMotionPreference(true)
    const second = mountStore()
    expect(second.store.shouldReduceMotion).toBe(true)
    expect(second.store.keepDefaultTransitions).toBe(false)
    second.wrapper.unmount()
  })
})
