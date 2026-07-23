import { red } from 'vuetify/util/colors'
import { getVariables } from '@/themes/global'

export default {
  id: 'dark-redesigned',
  theme: {
    dark: true,
    colors: {
      ...getVariables(true),
      primary: '#7C3AED',
      secondary: '#27272A',
      accent: '#A78BFA',
      navbar: '#0C0C0F',
      background: '#09090B',
      surface: '#18181B',
      'surface-variant': '#27272A',
      'on-background': '#FAFAFA',
      'on-surface': '#F4F4F5',
      selected: '#3F3F46',
      download: '#22C55E',
      upload: '#C4B5FD',
      ratio: '#A78BFA',
      category: '#7C3AED',
      tag: '#8B5CF6',
      'active-category': '#7C3AED',
      'active-category-disabled': '#3B1B70',
      'active-tag': '#8B5CF6',
      'active-tag-disabled': '#42247A',
      red: red.accent3,
    },
  },
}
