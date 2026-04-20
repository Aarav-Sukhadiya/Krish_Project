const PALETTE = [
  '#2563eb', // blue
  '#0ea5e9', // sky
  '#14b8a6', // teal
  '#10b981', // emerald
  '#84cc16', // lime
  '#f59e0b', // amber
  '#f97316', // orange
  '#ef4444', // red
  '#ec4899', // pink
  '#8b5cf6', // violet
]

export function colorForTitle(title) {
  if (!title) return PALETTE[0]
  let hash = 0
  for (let i = 0; i < title.length; i += 1) {
    hash = (hash * 31 + title.charCodeAt(i)) >>> 0
  }
  return PALETTE[hash % PALETTE.length]
}

export function tintedBackground(hex) {
  // soft background at 12% alpha
  return `${hex}1f`
}
