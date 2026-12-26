import { describe, expect, test } from 'vitest'
import { planRound, quorum, rolesFor } from './committee'

const phases = (round: ReturnType<typeof planRound>) => round.beats.map(({ phase }) => phase)

describe('committee model', () => {
  test('needs 2f + 1 votes in a 3f + 1 committee', () => {
    expect([4, 7, 10, 31].map(quorum)).toEqual([3, 5, 7, 21])
  })

  test('puts the leader first and the proxy tail last in set A, and rotates the leader each view', () => {
    const roles = rolesFor(7, 6, 0)
    expect(roles.setA).toHaveLength(5)
    expect(roles.setB).toHaveLength(2)
    expect(roles.leader).toBe(roles.setA[0])
    expect(roles.proxyTail).toBe(roles.setA[4])
    expect(rolesFor(7, 6, 1).leader).toBe(roles.setA[1])
  })

  test('sends set A votes to the proxy tail in the normal case', () => {
    const round = planRound(7, 0, 0, new Set())
    expect(round.outcome).toBe('committed')
    expect(phases(round)).toEqual(['propose', 'prepare', 'prepareQc', 'commit', 'commitQc'])
    expect(round.beats[1].voters).toEqual(round.roles.setA)
    expect(round.beats[1].packets.every(({ to }) => to === round.roles.proxyTail)).toBe(true)
  })

  test('brings in set B when a set A member is offline', () => {
    const round = planRound(7, 0, 0, new Set([2]))
    expect(round.outcome).toBe('committed')
    expect(round.beats[1].voters).toEqual([0, 1, 3, 4, 5, 6])
  })

  test('broadcasts votes when the proxy tail is offline', () => {
    const round = planRound(7, 0, 0, new Set([4]))
    expect(round.outcome).toBe('committed')
    expect(new Set(round.beats[1].packets.map(({ to }) => to)).size).toBe(6)
  })

  test('changes view when the leader is offline and stops without a quorum', () => {
    expect(planRound(7, 0, 0, new Set([0])).outcome).toBe('nextView')
    expect(planRound(7, 0, 0, new Set([0, 1, 2])).outcome).toBe('stalled')
  })
})
