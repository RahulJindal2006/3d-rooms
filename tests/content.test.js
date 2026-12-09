import assert from 'node:assert/strict'
import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { test } from 'node:test'
import facts from '../src/content.data.js'
import { ROOMS, ROOM_IDS } from '../src/lib/rooms.js'
import { screenPictures } from '../src/lib/screens.js'

const pub = new URL('../public', import.meta.url).pathname

test('every project has a picture for the monitor, and its links are whole addresses', () => {
  assert.ok(facts.projects.length >= 1)
  for (const p of facts.projects) {
    assert.ok(existsSync(`${pub}/screens/${p.id}.webp`), p.id)
    for (const url of [p.live, p.source, p.more]) assert.match(url, /^https:\/\//, `${p.id}: ${url}`)
    assert.ok(p.name && p.kind && p.tag && p.when && p.stack.length)
  }
})

test('every screen in both rooms has its picture, whichever project is open', () => {
  for (const id of ROOM_IDS) {
    for (const p of facts.projects) {
      const wanted = screenPictures(id, { project: p.id })
      assert.deepEqual(Object.keys(wanted).sort(), Object.values(ROOMS[id].screens).sort())
      for (const url of Object.values(wanted)) assert.ok(existsSync(pub + url), url)
    }
  }
})

test('every model file a room names is there, with its unpackers, and each room has its still picture', () => {
  for (const id of ROOM_IDS) {
    for (const file of ROOMS[id].models) assert.ok(existsSync(`${pub}/models/${file}`), file)
    assert.ok(existsSync(`${pub}/posters/${id}.webp`))
  }
  for (const file of ['draco/draco_wasm_wrapper.js', 'draco/draco_decoder.wasm', 'basis/basis_transcoder.js', 'basis/basis_transcoder.wasm']) assert.ok(existsSync(`${pub}/${file}`), file)
  assert.equal(readdirSync(`${pub}/models/dark`).length + readdirSync(`${pub}/models/light`).length, 8)
})

test('the page asks nothing of another site in order to draw itself', () => {
  const read = (dir) =>
    readdirSync(new URL(dir, import.meta.url), { recursive: true, withFileTypes: true })
      .filter((f) => f.isFile() && /\.(jsx?|css)$/.test(f.name))
      .map((f) => readFileSync(`${f.parentPath}/${f.name}`, 'utf8'))
  for (const text of read('../src')) {
    // addresses that are fetched: script and style sources, fonts, loaders' paths
    assert.doesNotMatch(text, /(?:src|url|setDecoderPath|setTranscoderPath)\s*[(=]\s*['"`]https?:\/\//)
    assert.doesNotMatch(text, /gstatic|googleapis|unpkg|jsdelivr/)
  }
})

test('the facts carry what the page shows of them', () => {
  assert.match(facts.email, /^[^@\s]+@[^@\s]+$/)
  for (const url of [facts.site, facts.linkedin, facts.github, facts.resume]) assert.match(url, /^https:\/\//)
  assert.ok(facts.about.story.length > 100 && facts.about.degrees.length === 2)
  assert.ok(facts.experience.every((e) => e.role && e.org && e.period && e.line))
  assert.ok(facts.awards.every((a) => a.event && a.result && a.line))
  assert.ok(facts.skills.every((g) => g.group && g.items.length))
  assert.ok(facts.certifications.every((c) => c.score <= c.max && /^https:\/\//.test(c.url)))
})
