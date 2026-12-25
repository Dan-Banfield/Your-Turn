import Fuse from 'fuse.js'
import type { Entry } from './catalog'
function clean(str: string) {
  return str
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[^a-z0-9]/g, '')
}
export function makeSearch(entries: Entry[], threshold = 0.35) {
  const rows = entries.map((game) => ({
    game,
    keys: [game.name, ...game.aliases].map(clean),
  }))
  const fuzzy = new Fuse(rows, {
    keys: ['keys'],
    threshold,
    ignoreLocation: true,
    ignoreFieldNorm: true,
  })
  return (input: string) => {
    const q = clean(input)
    if (!q) return []
    const exact = rows.filter((x) => x.keys.includes(q))
    const prefix = rows.filter((x) => x.keys.some((k) => k.startsWith(q)))
    const partial = rows.filter((x) => x.keys.some((k) => k.includes(q)))
    const found = q.length < 3 ? [] : fuzzy.search(q).map((r) => r.item)
    return [
      ...new Set(
        [...exact, ...prefix, ...partial, ...found].map((x) => x.game),
      ),
    ]
  }
}
