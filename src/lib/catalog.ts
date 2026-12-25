export const categories = {
  family: 'Family',
  card: 'Card games',
  party: 'Party',
  strategy: 'Strategy',
  'two-player': 'Two-player',
}
export type Category = keyof typeof categories
export interface Entry {
  slug: string
  name: string
  aliases: string[]
  category: Category
  players: string
  minutes: string
  adult: boolean
}
export interface Guide extends Entry {
  age: number
  edition: string
  summary: string
  setup: string[]
  firstTurn: string
  tricky: string[]
  win: string
  references: { title: string; url: string }[]
  verified: boolean
}
export const popular = [
  'uno',
  'monopoly',
  'catan',
  'codenames',
  'jenga',
  'dobble',
  'ticket-to-ride',
  'chess',
]
export function artwork({ slug, category }: Entry) {
  return popular.includes(slug)
    ? slug
    : {
        family: 'monopoly',
        card: 'uno',
        strategy: 'catan',
        party: 'codenames',
        'two-player': 'chess',
      }[category]
}
