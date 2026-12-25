import { readdirSync, readFileSync } from 'node:fs'
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { makeSearch } from '../src/lib/search.ts'
import { popular, categories, type Guide } from '../src/lib/catalog.ts'

const games: Guide[] = readdirSync('src/games')
  .filter((f) => f.endsWith('.json'))
  .map((file) => {
    const data = JSON.parse(readFileSync('src/games/' + file, 'utf8'))
    return { ...data, slug: file.slice(0, -5) }
  })
test('launch catalogue, featured links and unique names', () => {
  assert.equal(new Set(games.map((g) => g.slug)).size, games.length)
  assert.equal(
    new Set(games.map((g) => g.name.toLowerCase())).size,
    games.length,
  )
  for (const [key, min] of Object.entries({
    family: 25,
    card: 20,
    party: 25,
    strategy: 20,
    'two-player': 10,
  }))
    assert.ok(games.filter((g) => g.category === key).length >= min, key)
  for (const slug of popular)
    assert.ok(
      games.some((g) => g.slug === slug),
      slug,
    )
})
test('every guide has short copy, metadata, rules and sources', () => {
  const filled = (s: unknown) => typeof s === 'string' && s.trim().length > 0
  for (const g of games) {
    assert.match(g.slug, /^[a-z0-9]+(-[a-z0-9]+)*$/)
    assert.ok(Object.hasOwn(categories, g.category), g.slug)
    assert.ok(
      [
        g.name,
        g.players,
        g.minutes,
        g.edition,
        g.summary,
        g.firstTurn,
        g.win,
      ].every(filled),
      g.slug,
    )
    assert.ok(Number.isInteger(g.age) && g.age > 0, g.slug)
    assert.ok(
      typeof g.adult === 'boolean' && typeof g.verified === 'boolean',
      g.slug,
    )
    assert.ok(Array.isArray(g.aliases) && g.aliases.every(filled), g.slug)
    for (const arr of [g.setup, g.tricky])
      assert.ok(Array.isArray(arr) && arr.length && arr.every(filled), g.slug)
    assert.ok(g.references.length, g.slug)
    for (const ref of g.references)
      assert.ok(
        filled(ref.title) && new URL(ref.url).protocol === 'https:',
        g.slug,
      )
    assert.equal(g.summary.trim().split(/(?<=[.])\s+/).length, 3, g.slug)
    assert.ok(g.summary.trim().split(/\s+/).length <= 60, g.slug)
  }
})
test('search prioritises exact names, aliases, partial names and typos', () => {
  const search = makeSearch(games)
  for (const entry of games)
    assert.equal(search(entry.name)[0].slug, entry.slug)
  for (const [query, expected] of Object.entries({
    uNo: 'uno',
    clue: 'cluedo',
    cluedo: 'cluedo',
    'Ticket to': 'ticket-to-ride',
    monoply: 'monopoly',
    'spot it': 'dobble',
    Cattn: 'catan',
  })) {
    assert.equal(search(query)[0]?.slug, expected, query)
  }
  assert.deepEqual(search('zzzzzzzzzzzz'), [])
})
