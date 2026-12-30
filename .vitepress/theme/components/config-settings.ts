export interface ConfigSetting {
  path: string
  type: string
  default: string
  env?: string
  doc?: string
}

export interface ConfigGroup {
  /** Top-level table name. Empty for the keys that are outside any table. */
  name: string
  settings: ConfigSetting[]
}

export function isConfigReference(value: unknown): value is { settings: ConfigSetting[] } {
  if (typeof value !== 'object' || value === null || !('settings' in value)) return false
  return (
    Array.isArray(value.settings) &&
    value.settings.every((setting: unknown) => {
      if (typeof setting !== 'object' || setting === null) return false
      const { path, type, default: defaultValue } = setting as Record<string, unknown>
      return typeof path === 'string' && typeof type === 'string' && typeof defaultValue === 'string'
    })
  )
}

/** Group settings by top-level table, keeping those that contain every word of the filter. */
export function groupSettings(settings: ConfigSetting[], filter: string): ConfigGroup[] {
  const words = filter.toLowerCase().split(/\s+/u).filter(Boolean)
  const groups = new Map<string, ConfigSetting[]>()
  for (const setting of settings) {
    const text = `${setting.path} ${setting.env ?? ''} ${setting.doc ?? ''}`.toLowerCase()
    if (!words.every((word) => text.includes(word))) continue
    const name = setting.path.includes('.') ? setting.path.split('.')[0].replace(/\[\]$/u, '') : ''
    groups.set(name, [...(groups.get(name) ?? []), setting])
  }
  return [...groups].map(([name, members]) => ({ name, settings: members }))
}

/** Split text at backticks. Odd parts are code. */
export function codeSegments(text: string): Array<{ text: string; code: boolean }> {
  return text
    .split('`')
    .map((part, index) => ({ text: part, code: index % 2 === 1 }))
    .filter((segment) => segment.text !== '')
}
