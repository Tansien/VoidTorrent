import { createTestingPinia } from '@pinia/testing'
import { mount, RouterLinkStub } from '@vue/test-utils'
import Navbar from './Navbar.vue'
import vuetify from '@/plugins/vuetify'

describe('Navbar', () => {
  it('uses a named link for home navigation', () => {
    const wrapper = mount(Navbar, {
      global: {
        plugins: [createTestingPinia(), vuetify],
        stubs: {
          ActiveFilters: true,
          RouterLink: RouterLinkStub,
          TorrentSearchbar: true,
          TopContainer: true,
          VAppBar: { template: '<header><slot /></header>' },
          VAppBarNavIcon: true,
          VSpacer: true,
        },
      },
    })

    const home = wrapper.getComponent(RouterLinkStub)
    expect(home.props('to')).toEqual({ name: 'dashboard' })
    expect(home.attributes('aria-label')).toBe('VoidTorrent home')
  })
})
