import type { Guide, Entry } from './catalog'
const files = import.meta.glob<Omit<Guide, 'slug'>>('../games/*.json', {
  eager: true,
  import: 'default',
})
export const games: Guide[] = Object.entries(files)
  .map(([file, guide]) => ({
    ...guide,
    slug: file.split('/').pop()!.slice(0, -5),
  }))
  .sort((a, b) => a.name.localeCompare(b.name, 'en'))
export const index: Entry[] = games.map(
  ({ slug, name, aliases, category, players, minutes, adult }) => ({
    slug,
    name,
    aliases,
    category,
    players,
    minutes,
    adult,
  }),
)
