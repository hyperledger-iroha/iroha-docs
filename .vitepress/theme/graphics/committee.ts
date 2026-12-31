/**
 * A small model of one Sumeragi round, used to drive the committee animation.
 *
 * It follows the normal case and the fallback stages of the protocol: set A votes to the proxy tail, set B joins when
 * a set-A vote is missing, every member broadcasts when the proxy tail is silent, and a timeout certificate moves the
 * height to the next view when the leader is silent. Leader demotion and re-proposals are left out.
 */
export interface Roles {
  leader: number
  proxyTail: number
  setA: number[]
  setB: number[]
}

export type Phase = 'propose' | 'prepare' | 'prepareQc' | 'commit' | 'commitQc' | 'waiting' | 'timeout' | 'stalled'

export interface Packet {
  from: number
  to: number
}

export interface Beat {
  phase: Phase
  duration: number
  packets: Packet[]
  /** Members whose vote for this phase is being sent. */
  voters: number[]
}

export interface Round {
  roles: Roles
  beats: Beat[]
  outcome: 'committed' | 'nextView' | 'stalled'
}

export function faultTolerance(size: number): number {
  return Math.floor((size - 1) / 3)
}

export function quorum(size: number): number {
  return size - faultTolerance(size)
}

export function rolesFor(size: number, height: number, view: number): Roles {
  const order = Array.from({ length: size }, (_, index) => (height + view + index) % size)
  const setSize = quorum(size)
  return {
    leader: order[0],
    proxyTail: order[setSize - 1],
    setA: order.slice(0, setSize),
    setB: order.slice(setSize),
  }
}

const fanOut = (from: number, members: readonly number[]): Packet[] =>
  members.filter((to) => to !== from).map((to) => ({ from, to }))

const fanIn = (members: readonly number[], to: number): Packet[] =>
  members.filter((from) => from !== to).map((from) => ({ from, to }))

export function planRound(size: number, height: number, view: number, offline: ReadonlySet<number>): Round {
  const roles = rolesFor(size, height, view)
  const online = Array.from({ length: size }, (_, index) => index).filter((member) => !offline.has(member))

  if (online.length < quorum(size)) {
    return { roles, outcome: 'stalled', beats: [{ phase: 'stalled', duration: 2600, packets: [], voters: [] }] }
  }

  const broadcast = online.flatMap((member) => fanOut(member, online))

  if (offline.has(roles.leader)) {
    return {
      roles,
      outcome: 'nextView',
      beats: [
        { phase: 'waiting', duration: 1300, packets: [], voters: [] },
        { phase: 'timeout', duration: 1300, packets: broadcast, voters: online },
      ],
    }
  }

  const tailSilent = offline.has(roles.proxyTail)
  const setAComplete = roles.setA.every((member) => !offline.has(member))
  const voters = setAComplete ? roles.setA : online
  const votes = tailSilent ? broadcast : fanIn(voters, roles.proxyTail)
  const certificate = tailSilent ? [] : fanOut(roles.proxyTail, online)

  return {
    roles,
    outcome: 'committed',
    beats: [
      { phase: 'propose', duration: 1100, packets: fanOut(roles.leader, online), voters: [] },
      { phase: 'prepare', duration: 1100, packets: votes, voters },
      { phase: 'prepareQc', duration: 900, packets: certificate, voters },
      { phase: 'commit', duration: 1100, packets: votes, voters },
      { phase: 'commitQc', duration: 1700, packets: certificate, voters: online },
    ],
  }
}
