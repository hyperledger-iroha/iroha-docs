import { describe, expect, it } from 'vitest'
import { SCENES } from './scenes'

describe.each(Object.entries(SCENES))('scene %s', (_name, scene) => {
  const ids = scene.nodes.map(({ id }) => id)

  it('places each node once, inside the grid', () => {
    expect(new Set(ids).size).toBe(ids.length)
    expect(new Set(scene.nodes.map(({ column, row }) => `${column}:${row}`)).size).toBe(scene.nodes.length)
    for (const { column, row } of scene.nodes) {
      expect(column).toBeGreaterThan(0)
      expect(column).toBeLessThanOrEqual(scene.columns)
      expect(row).toBeGreaterThan(0)
      expect(row).toBeLessThanOrEqual(scene.rows)
    }
  })

  it('names every node and uses only known nodes in its steps', () => {
    for (const node of scene.nodes) expect(node.name ?? node.label).toBeTruthy()
    for (const { moves = [], focus = [] } of scene.steps) {
      expect(moves.length + focus.length).toBeGreaterThan(0)
      for (const id of [...focus, ...moves.flatMap(({ from, to }) => [from, to])]) expect(ids).toContain(id)
    }
  })
})
