<script setup lang="ts">
import { storeToRefs } from 'pinia'
import ActiveFilters from './TopWidgets/ActiveFilters.vue'
import TopContainer from './TopWidgets/TopContainer.vue'
import TorrentSearchbar from '@/components/TorrentSearchbar.vue'
import { useNavbarStore } from '@/stores'

const { isDrawerOpen } = storeToRefs(useNavbarStore())
const iconUrl = `${import.meta.env.BASE_URL}icon.svg`

function toggleDrawer() {
  isDrawerOpen.value = !isDrawerOpen.value
}
</script>

<template>
  <v-app-bar class="ios-padding">
    <v-app-bar-nav-icon @click="toggleDrawer" />
    <router-link :to="{ name: 'dashboard' }" class="title-wrapper cursor-pointer" aria-label="VoidTorrent home">
      <img :src="iconUrl" alt="" />
      <span v-if="$vuetify.display.smAndUp">Void</span>
      <span v-if="$vuetify.display.smAndUp" class="text-accent">Torrent</span>
    </router-link>

    <ActiveFilters />

    <TorrentSearchbar v-if="$vuetify.display.lgAndUp" bg-color="background" class="px-6" />
    <v-spacer v-else />

    <TopContainer />
  </v-app-bar>
</template>

<style scoped lang="scss">
.title-wrapper {
  display: inline-flex;
  width: min-content;
  padding: 0.4em;
  align-items: center;
  color: inherit;
  font: inherit;
  font-size: larger;
  text-decoration: none;

  &:focus-visible {
    outline: 2px solid currentColor;
    outline-offset: 2px;
  }

  img {
    width: 1.75rem;
    height: 1.75rem;
    margin-right: 0.4rem;
  }
}
</style>
