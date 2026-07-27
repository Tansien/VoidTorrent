import { migrateVeilTheme, migrateVeilThemeFromBackend } from './vuetorrent'
import { ThemeMode } from '@/constants/vuetorrent'
import { DarkRedesigned, LightLegacy } from '@/themes'

describe('VEIL theme migration', () => {
  it('migrates legacy settings without overriding a migrated user choice', () => {
    const settings = {
      veilThemeVersion: 0,
      theme: {
        mode: ThemeMode.SYSTEM,
        light: 'light-redesigned',
        dark: 'dark-legacy',
      },
      unrelated: true,
    }

    expect(migrateVeilTheme(settings)).toBe(true)
    expect(settings).toEqual({
      veilThemeVersion: 1,
      theme: {
        mode: ThemeMode.DARK,
        light: LightLegacy.id,
        dark: DarkRedesigned.id,
      },
      unrelated: true,
    })

    settings.theme.mode = ThemeMode.LIGHT
    expect(migrateVeilTheme(settings)).toBe(false)
    expect(settings.theme.mode).toBe(ThemeMode.LIGHT)

    expect(migrateVeilTheme(settings, 0)).toBe(true)
    expect(settings.theme.mode).toBe(ThemeMode.DARK)
  })

  it('uses the backend version and retries a failed migration save', async () => {
    const settings = {
      veilThemeVersion: 1,
      theme: {
        mode: ThemeMode.LIGHT,
        light: LightLegacy.id,
        dark: DarkRedesigned.id,
      },
    }
    const saveState = vi.fn().mockResolvedValueOnce(false).mockResolvedValueOnce(true)

    await migrateVeilThemeFromBackend(settings, { veilThemeVersion: 1 }, saveState)
    expect(settings.theme.mode).toBe(ThemeMode.LIGHT)
    expect(saveState).not.toHaveBeenCalled()

    await migrateVeilThemeFromBackend(settings, {}, saveState)
    expect(settings.theme.mode).toBe(ThemeMode.DARK)
    expect(saveState).toHaveBeenCalledTimes(2)
  })
})
