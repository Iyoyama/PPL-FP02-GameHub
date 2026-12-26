export const AVATAR_PRESETS = [
  { id: 'aurora', label: 'Aurora', from: '#6EE7B7', to: '#2563EB' },
  { id: 'ember', label: 'Ember', from: '#F5B266', to: '#A84320' },
  { id: 'ocean', label: 'Ocean', from: '#67E8F9', to: '#1E3A8A' },
  { id: 'orchid', label: 'Orchid', from: '#F0ABFC', to: '#6D28D9' },
  { id: 'forest', label: 'Forest', from: '#BEF264', to: '#047857' },
  { id: 'sunset', label: 'Sunset', from: '#FDA4AF', to: '#BE123C' },
  { id: 'slate', label: 'Slate', from: '#E2E8F0', to: '#334155' },
]

export function getPreset(value) {
  if (typeof value === 'string' && value.startsWith('preset:')) {
    const id = value.slice(7)
    return AVATAR_PRESETS.find((p) => p.id === id) ?? AVATAR_PRESETS[0]
  }
  return null
}
