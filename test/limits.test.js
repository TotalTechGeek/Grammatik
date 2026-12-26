import { describe, expect, it } from 'vitest'
import { unlinkSync, writeFileSync } from 'node:fs'
import { createParser } from '../src/index.js'
import { emitModule } from '../src/emit.js'

const list = {
  tokens: [{ name: 'WS', pattern: '\\s+', skip: true }, { name: 'Int', pattern: '\\d+' }, { name: 'Comma', literal: ',' }],
  rules: { list: { as: [{ manySep: { rule: { consume: 'Int' }, sep: { consume: 'Comma' } } }, { map: [{ val: [] }, { val: 'image' }] }] } },
  start: 'list'
}
const input = Array(40000).fill(1).join(',')

describe('engine limits', () => {
  for (const execution of ['generated', 'interpreted']) {
    it(`${execution}: actions take lists as long as the input makes them`, () => {
      expect(createParser(list, { execution }).parse(input)).toHaveLength(40000)
    })
  }
})

// The engine's compiler refers to helpers of its own, which a generated file has to declare or avoid.
describe('generated modules run whatever the actions compile to', () => {
  const value = { val: [] }
  const actions = {
    map: { map: [value, { val: 'image' }] },
    cat: { cat: [{ val: [0, 'image'] }, 'x'] },
    merge: { merge: [value, []] },
    equals: { '==': [{ val: 'length' }, 2] },
    greater: { '>': [{ val: 'length' }, 1] },
    between: { '<': [0, { val: 'length' }, 9] }
  }

  for (const [name, action] of Object.entries(actions)) {
    it(name, async () => {
      const spec = { ...list, rules: { list: { as: [list.rules.list.as[0], action] } } }
      const file = new URL(`./_emitted-${name}.mjs`, import.meta.url)
      writeFileSync(file, emitModule(spec, { runtimeSpecifier: '../src/runtime.js' }))
      try {
        const { parse } = await import(file.href)
        expect(parse('1,2')).toEqual(createParser(spec).parse('1,2'))
      } finally {
        unlinkSync(file)
      }
    })
  }
})
