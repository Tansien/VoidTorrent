<script setup lang="ts">
import { storeToRefs } from 'pinia'
import { onBeforeMount, onMounted, watch, watchEffect, onBeforeUnmount } from 'vue'
import { toast } from 'vue3-toastify'
import AddPanel from './components/AddPanel.vue'
import AddTorrentDialog from './components/Dialogs/AddTorrentDialog.vue'
import DnDZone from './components/DnDZone.vue'
import Navbar from './components/Navbar/Navbar.vue'
import Sidebar from './components/Navbar/Sidebar.vue'
import { useBackendSync, useI18nUtils } from './composables'
import { TitleOptions } from './constants/vuetorrent'
import { formatPercent, formatSpeed } from './helpers'
import { backend } from './services/backend'
import {
  migrateVeilTheme,
  migrateVeilThemeFromBackend,
  useAddTorrentStore,
  useAppStore,
  useDashboardStore,
  useDialogStore,
  useGlobalStore,
  useLogStore,
  useMaindataStore,
  usePreferenceStore,
  useSidebarStore,
  useTorrentStore,
  useVueTorrentStore,
} from './stores'

const { t } = useI18nUtils()
const addTorrentStore = useAddTorrentStore()
const appStore = useAppStore()
const dashboardStore = useDashboardStore()
const dialogStore = useDialogStore()
const logStore = useLogStore()
const sidebarStore = useSidebarStore()
const maindataStore = useMaindataStore()
const { serverState } = storeToRefs(maindataStore)
const torrentStore = useTorrentStore()
const { torrents } = storeToRefs(torrentStore)
const preferencesStore = usePreferenceStore()
const { routerDomKey } = storeToRefs(useGlobalStore())
const vuetorrentStore = useVueTorrentStore()
migrateVeilTheme(vuetorrentStore)
const { language, shouldReduceMotion, uiTitleCustom, uiTitleType, useBitSpeed } = storeToRefs(vuetorrentStore)

const vuetorrentBackendSync = useBackendSync(vuetorrentStore, 'vuetorrent_webuiSettings', {
  blacklist: ['uiTitleCustom'],
})
const backendSyncObjects = [
  useBackendSync(dashboardStore, 'vuetorrent_dashboard', {
    whitelist: ['displayMode'],
  }),
  useBackendSync(torrentStore, 'vuetorrent_torrents', {
    whitelist: ['sortCriterias'],
  }),
  useBackendSync(sidebarStore, 'vuetorrent_sidebarSettings'),
]

async function checkAuthentication() {
  const authStatus = appStore.fetchAuthStatus()
  const timer = setTimeout(() => {
    toast.loading(t('login.pending'), {
      toastId: 'login-pending',
      onOpen: () => {
        void authStatus.finally(() => toast.remove('login-pending'))
      },
    })
  }, 1000)
  await authStatus.finally(() => clearTimeout(timer))
}

function blockContextMenu(event: Event) {
  if (!event.target) return

  const targetNode = event.target as Element
  if (targetNode.closest('[data-custom-context-menu]')) {
    event.preventDefault()
    return false
  }
}

// PWA file handler
function addLaunchQueueConsumer() {
  const win = window as {
    launchQueue?: {
      setConsumer: (callback: (launchParams: { files: Readonly<FileSystemFileHandle[]>; targetURL: string }) => void) => void
    }
  }
  win.launchQueue?.setConsumer(launchParams => {
    if (launchParams.files && launchParams.files.length) {
      void Promise.all(launchParams.files.map(async file => addTorrentStore.pushTorrentToQueue(await file.getFile()))).then(() => dialogStore.createDialog(AddTorrentDialog))
    }
  })
}

onBeforeMount(() => {
  vuetorrentStore.updateTheme()
  vuetorrentStore.setLanguage(language.value)
  addLaunchQueueConsumer()

  document.addEventListener('contextmenu', blockContextMenu)
})

onMounted(() => {
  // Global error handler flag
  sessionStorage.setItem('vuetorrent_mounted', 'true')

  void checkAuthentication()
})

onBeforeUnmount(() => {
  document.removeEventListener('contextmenu', blockContextMenu)
  document.documentElement.classList.remove('reduce-motion')
})

watch(shouldReduceMotion, value => document.documentElement.classList.toggle('reduce-motion', value), { immediate: true })

watch(
  () => appStore.isAuthenticated,
  async isAuthenticated => {
    if (isAuthenticated) {
      maindataStore.startMaindataSync()
      await preferencesStore.fetchPreferences()
      await logStore.cleanAndFetchLogs()

      void backend.ping().then(async ok => {
        if (ok) {
          const [backendSettings] = await Promise.allSettled([vuetorrentBackendSync.loadState(), ...backendSyncObjects.map(obj => obj.loadState())])
          if (backendSettings.status === 'fulfilled') {
            await migrateVeilThemeFromBackend(vuetorrentStore, backendSettings.value, vuetorrentBackendSync.saveState)
          }
          vuetorrentBackendSync.registerWatcher()
          backendSyncObjects.forEach(obj => obj.registerWatcher())
        }
      })
    } else {
      maindataStore.stopMaindataSync()
      vuetorrentBackendSync.cancelWatcher()
      backendSyncObjects.forEach(obj => obj.cancelWatcher())
    }
  },
  {
    immediate: true,
  }
)

watchEffect(() => {
  const appInstanceName = preferencesStore.preferences?.app_instance_name
  const baseName = appInstanceName && appInstanceName.length ? appInstanceName : 'VoidTorrent'

  const mode = uiTitleType.value
  switch (mode) {
    case TitleOptions.GLOBAL_SPEED: {
      const dl_speed = formatSpeed(serverState.value?.dl_info_speed ?? 0, useBitSpeed.value)
      const ul_speed = formatSpeed(serverState.value?.up_info_speed ?? 0, useBitSpeed.value)
      document.title = `[D: ${dl_speed}, U: ${ul_speed}] ${baseName}`
      break
    }
    case TitleOptions.FIRST_TORRENT_STATUS: {
      const torrent = torrents.value.at(0)
      if (torrent) {
        const dl_speed = formatSpeed(torrent.dlspeed, useBitSpeed.value)
        const ul_speed = formatSpeed(torrent.upspeed, useBitSpeed.value)
        const progress = formatPercent(torrent.progress)
        document.title = `[D: ${dl_speed}, U: ${ul_speed}, ${progress}] ${baseName}`
      } else {
        document.title = `[N/A] ${baseName}`
      }
      break
    }
    case TitleOptions.CUSTOM:
      document.title = uiTitleCustom.value
      break
    case TitleOptions.DEFAULT:
      document.title = baseName
      break
  }
})
</script>

<template>
  <v-app class="text-noselect">
    <component :is="dialog.component" v-for="dialog in dialogStore.dialogs.values()" :key="dialog.guid" v-bind="{ guid: dialog.guid, ...dialog.props }" />
    <Sidebar v-if="appStore.isAuthenticated" />
    <Navbar v-if="appStore.isAuthenticated" />
    <v-main>
      <router-view :key="routerDomKey" />
    </v-main>
    <AddPanel v-if="appStore.isAuthenticated" />
    <DnDZone />
  </v-app>
</template>
